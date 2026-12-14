import { computeBackoffMs } from '../../../shared/backoff';
import type { AlertLocation, PanicAlert } from '../domain/types';
import type { AlertQueuePorts } from './ports';

export interface AlertQueueSnapshot {
  readonly alerts: readonly PanicAlert[];
  readonly hydrated: boolean;
}

export interface AlertQueueOptions {
  readonly citizenId?: string;
  readonly dedupCooldownMs?: number;
}

export interface AlertQueue {
  hydrate: () => Promise<void>;
  enqueuePanic: () => Promise<PanicAlert>;
  flush: () => Promise<void>;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => AlertQueueSnapshot;
  dispose: () => void;
}

const DEFAULT_CITIZEN_ID = 'citizen-1';
const DEFAULT_DEDUP_COOLDOWN_MS = 10_000;

const QUEUE_BACKOFF = {
  baseMs: 1000,
  maxMs: 30_000,
  jitterRatio: 0.25,
} as const;

/**
 * Creates a persistent, offline-safe panic alert queue with idempotency-key retries,
 * single-citizen double-tap coalescing, and a `useSyncExternalStore`-compatible API.
 */
export function createAlertQueue(
  ports: AlertQueuePorts,
  options: AlertQueueOptions = {},
): AlertQueue {
  const citizenId = options.citizenId ?? DEFAULT_CITIZEN_ID;
  const dedupCooldownMs = options.dedupCooldownMs ?? DEFAULT_DEDUP_COOLDOWN_MS;

  let snapshot: AlertQueueSnapshot = { alerts: [], hydrated: false };
  const listeners = new Set<() => void>();
  const inFlightIds = new Set<string>();
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let unsubscribeConnectivity: (() => void) | null = null;
  let hydratePromise: Promise<void> | null = null;
  let activeEnqueuePromise: Promise<PanicAlert> | null = null;
  let activeFlushPromise: Promise<void> | null = null;
  let flushRequestedAgain = false;
  let disposed = false;

  /** Updates the immutable snapshot reference and notifies subscribers. */
  function commit(alerts: readonly PanicAlert[], hydrated = snapshot.hydrated): void {
    snapshot = { alerts, hydrated };
    for (const listener of listeners) {
      listener();
    }
  }

  /** Cancels any pending retry timer. */
  function clearRetryTimer(): void {
    if (retryTimer !== null) {
      ports.clock.clearTimeout(retryTimer);
      retryTimer = null;
    }
  }

  /** Finds an active or recently delivered alert for this citizen so double-taps coalesce. */
  function findReusableAlert(nowMs: number): PanicAlert | undefined {
    return snapshot.alerts.find((alert) => {
      if (alert.citizenId !== citizenId) {
        return false;
      }
      if (alert.state === 'pending' || alert.state === 'sending') {
        return true;
      }
      return dedupCooldownMs > 0 && nowMs - alert.createdAt < dedupCooldownMs;
    });
  }

  /** Schedules the next flush aligned with the earliest pending `nextAttemptAt`. */
  function scheduleNextRetry(alerts: readonly PanicAlert[]): void {
    clearRetryTimer();
    if (disposed) {
      return;
    }

    const now = ports.clock.now();
    let earliest: number | null = null;
    for (const alert of alerts) {
      if (alert.state === 'pending' && alert.nextAttemptAt !== null) {
        if (earliest === null || alert.nextAttemptAt < earliest) {
          earliest = alert.nextAttemptAt;
        }
      }
    }

    if (earliest === null) {
      return;
    }

    const delayMs = Math.max(0, earliest - now);
    retryTimer = ports.clock.setTimeout(() => {
      retryTimer = null;
      void flush();
    }, delayMs);
  }

  /** Fetches location without ever letting permission/GPS failures block an emergency alert. */
  async function safeGetLocation(): Promise<AlertLocation | null> {
    try {
      return await ports.location.getCurrentLocation();
    } catch {
      return null;
    }
  }

  /** Replaces a single alert by ID and persists the updated queue. */
  async function updateAlertAndSave(
    id: string,
    updater: (current: PanicAlert) => PanicAlert,
  ): Promise<void> {
    const nextAlerts = snapshot.alerts.map((item) => (item.id === id ? updater(item) : item));
    await ports.storage.saveAlerts(nextAlerts);
    commit(nextAlerts);
  }

  /** Sends one pending alert and updates its state based on server confirmation or retryable error. */
  async function deliverOne(alert: PanicAlert): Promise<void> {
    if (inFlightIds.has(alert.id) || disposed) {
      return;
    }
    inFlightIds.add(alert.id);

    try {
      await updateAlertAndSave(alert.id, (current) => ({
        ...current,
        state: 'sending',
      }));

      const result = await ports.api.sendAlert(alert);
      if (disposed) {
        return;
      }

      if (result.kind === 'accepted') {
        await updateAlertAndSave(alert.id, (current) => ({
          ...current,
          state: 'delivered',
          nextAttemptAt: null,
          serverAlertId: result.ack.alertId,
          serverReceivedAt: result.ack.receivedAt,
        }));
        return;
      }

      const delayMs = computeBackoffMs(alert.attempts, QUEUE_BACKOFF, () => ports.random.next());
      const nextAttemptAt = ports.clock.now() + delayMs;
      await updateAlertAndSave(alert.id, (current) => ({
        ...current,
        state: 'pending',
        attempts: current.attempts + 1,
        nextAttemptAt,
      }));
    } finally {
      inFlightIds.delete(alert.id);
    }
  }

  /** Executes a single-flight flush pass over all due pending alerts while online. */
  async function runFlushPass(): Promise<void> {
    do {
      flushRequestedAgain = false;
      if (disposed) {
        return;
      }

      const online = await ports.connectivity.isOnline();
      if (!online || disposed) {
        return;
      }

      const now = ports.clock.now();
      const dueAlerts = snapshot.alerts.filter(
        (alert) =>
          alert.state === 'pending' &&
          !inFlightIds.has(alert.id) &&
          (alert.nextAttemptAt === null || alert.nextAttemptAt <= now),
      );

      for (const alert of dueAlerts) {
        if (disposed) {
          return;
        }
        const stillOnline = await ports.connectivity.isOnline();
        if (!stillOnline) {
          return;
        }
        await deliverOne(alert);
      }
    } while (flushRequestedAgain && !disposed);

    scheduleNextRetry(snapshot.alerts);
  }

  /** Flushes pending alerts, coalescing concurrent flush triggers into a single pass. */
  function flush(): Promise<void> {
    if (disposed) {
      return Promise.resolve();
    }
    if (activeFlushPromise) {
      flushRequestedAgain = true;
      return activeFlushPromise;
    }
    activeFlushPromise = runFlushPass().finally(() => {
      activeFlushPromise = null;
    });
    return activeFlushPromise;
  }

  return {
    hydrate(): Promise<void> {
      if (hydratePromise) {
        return hydratePromise;
      }
      hydratePromise = (async () => {
        const loaded = await ports.storage.loadAlerts();
        // Recover any alerts left in 'sending' when the app was terminated.
        let recovered = false;
        const normalized = loaded.map((alert) => {
          if (alert.state === 'sending') {
            recovered = true;
            return { ...alert, state: 'pending' as const, nextAttemptAt: null };
          }
          return alert;
        });

        if (recovered) {
          await ports.storage.saveAlerts(normalized);
        }

        commit(normalized, true);

        unsubscribeConnectivity = ports.connectivity.subscribe((online) => {
          if (!online || disposed) {
            return;
          }
          clearRetryTimer();
          // Clear backoff wait when connectivity recovers so queued alerts flush immediately.
          const ready = snapshot.alerts.map((alert) =>
            alert.state === 'pending' && alert.nextAttemptAt !== null
              ? { ...alert, nextAttemptAt: null }
              : alert,
          );
          commit(ready);
          void flush();
        });

        void flush();
      })();

      return hydratePromise;
    },

    enqueuePanic(): Promise<PanicAlert> {
      if (activeEnqueuePromise) {
        return activeEnqueuePromise;
      }

      const existing = findReusableAlert(ports.clock.now());
      if (existing) {
        if (existing.state === 'pending') {
          void flush();
        }
        return Promise.resolve(existing);
      }

      activeEnqueuePromise = (async () => {
        const id = ports.id.nextUuid();
        const createdAt = ports.clock.now();
        const location = await safeGetLocation();

        const alert: PanicAlert = {
          id,
          citizenId,
          createdAt,
          location,
          state: 'pending',
          attempts: 0,
          nextAttemptAt: null,
          serverAlertId: null,
          serverReceivedAt: null,
        };

        const nextAlerts = [alert, ...snapshot.alerts];
        // Persist before attempting any network send so an immediate crash never loses the alert.
        await ports.storage.saveAlerts(nextAlerts);
        commit(nextAlerts);

        void flush();
        return alert;
      })().finally(() => {
        activeEnqueuePromise = null;
      });

      return activeEnqueuePromise;
    },

    flush,

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    getSnapshot(): AlertQueueSnapshot {
      return snapshot;
    },

    dispose(): void {
      disposed = true;
      clearRetryTimer();
      unsubscribeConnectivity?.();
      unsubscribeConnectivity = null;
    },
  };
}
