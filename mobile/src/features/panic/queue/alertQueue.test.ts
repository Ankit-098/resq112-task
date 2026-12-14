import type { PanicAlert } from '../domain/types';
import { createAlertQueue } from './alertQueue';
import type { AlertQueuePorts, SendAlertResult } from './ports';

interface FakeHarnessOptions {
  initialStorage?: readonly PanicAlert[];
  online?: boolean;
  location?: { readonly lat: number; readonly lng: number } | null;
  sendHandler?: (alert: PanicAlert) => Promise<SendAlertResult>;
}

function createFakePorts(options: FakeHarnessOptions = {}) {
  let persisted: PanicAlert[] = [...(options.initialStorage ?? [])];
  let online = options.online ?? true;
  let nowMs = 1_000_000;
  let uuidCounter = 0;
  const events: string[] = [];
  const connectivityListeners = new Set<(isOnline: boolean) => void>();

  const ports: AlertQueuePorts = {
    storage: {
      loadAlerts: async () => [...persisted],
      saveAlerts: async (alerts) => {
        events.push('storage.save');
        persisted = [...alerts];
      },
    },
    api: {
      sendAlert: async (alert) => {
        events.push(`api.send:${alert.id}`);
        if (options.sendHandler) {
          return options.sendHandler(alert);
        }
        return {
          kind: 'accepted',
          ack: { alertId: `srv-${alert.id}`, receivedAt: nowMs + 10 },
        };
      },
    },
    connectivity: {
      isOnline: async () => online,
      subscribe: (listener) => {
        connectivityListeners.add(listener);
        return () => {
          connectivityListeners.delete(listener);
        };
      },
    },
    location: {
      getCurrentLocation: async () => options.location ?? null,
    },
    clock: {
      now: () => nowMs,
      setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
      clearTimeout: (id) => globalThis.clearTimeout(id),
    },
    random: {
      next: () => 0.5,
    },
    id: {
      nextUuid: () => `uuid-${++uuidCounter}`,
    },
  };

  return {
    ports,
    events,
    getPersisted: () => persisted,
    advanceNow: (ms: number) => {
      nowMs += ms;
    },
    setOnline: (nextOnline: boolean) => {
      online = nextOnline;
      for (const listener of connectivityListeners) {
        listener(nextOnline);
      }
    },
  };
}

describe('createAlertQueue', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('persists a panic alert to storage before attempting any network request', async () => {
    const harness = createFakePorts({ online: true });
    const queue = createAlertQueue(harness.ports);
    await queue.hydrate();

    await queue.enqueuePanic();
    await queue.flush();

    const saveIndex = harness.events.indexOf('storage.save');
    const sendIndex = harness.events.indexOf('api.send:uuid-1');
    expect(saveIndex).toBeGreaterThanOrEqual(0);
    expect(sendIndex).toBeGreaterThan(saveIndex);
    queue.dispose();
  });

  it('creates the alert even when location is unavailable', async () => {
    const harness = createFakePorts({ online: false, location: null });
    const queue = createAlertQueue(harness.ports);
    await queue.hydrate();

    const alert = await queue.enqueuePanic();
    expect(alert.id).toBe('uuid-1');
    expect(alert.location).toBeNull();
    expect(harness.getPersisted()).toHaveLength(1);
    queue.dispose();
  });

  it('retries 503 responses with exponential backoff and jitter until 202', async () => {
    let callCount = 0;
    const harness = createFakePorts({
      online: true,
      sendHandler: async (alert) => {
        callCount += 1;
        if (callCount < 3) {
          return { kind: 'retryableError', status: 503 };
        }
        return {
          kind: 'accepted',
          ack: { alertId: `srv-${alert.id}`, receivedAt: 2_000_000 },
        };
      },
    });

    const queue = createAlertQueue(harness.ports);
    await queue.hydrate();
    await queue.enqueuePanic();

    // Flush attempt 1 (503 -> schedules attempt after 1000ms since random=0.5)
    await jest.advanceTimersByTimeAsync(0);
    expect(callCount).toBe(1);
    expect(queue.getSnapshot().alerts[0]?.state).toBe('pending');
    expect(queue.getSnapshot().alerts[0]?.serverAlertId).toBeNull();

    // Before 1000ms elapses, no retry yet
    await jest.advanceTimersByTimeAsync(999);
    expect(callCount).toBe(1);

    // At 1000ms, retry #2 runs (503 -> schedules 2000ms)
    harness.advanceNow(1000);
    await jest.advanceTimersByTimeAsync(1);
    expect(callCount).toBe(2);

    // At +2000ms, retry #3 runs and receives 202
    harness.advanceNow(2000);
    await jest.advanceTimersByTimeAsync(2000);
    expect(callCount).toBe(3);

    const delivered = queue.getSnapshot().alerts[0];
    expect(delivered?.state).toBe('delivered');
    expect(delivered?.serverAlertId).toBe('srv-uuid-1');
    queue.dispose();
  });

  it('stops retrying only after receiving 202 and records server alertId', async () => {
    let callCount = 0;
    const harness = createFakePorts({
      online: true,
      sendHandler: async () => {
        callCount += 1;
        return {
          kind: 'accepted',
          ack: { alertId: 'srv-ack-99', receivedAt: 1_000_500 },
        };
      },
    });

    const queue = createAlertQueue(harness.ports);
    await queue.hydrate();
    await queue.enqueuePanic();
    await jest.advanceTimersByTimeAsync(10_000);

    expect(callCount).toBe(1);
    expect(queue.getSnapshot().alerts[0]?.state).toBe('delivered');
    expect(queue.getSnapshot().alerts[0]?.serverAlertId).toBe('srv-ack-99');
    queue.dispose();
  });

  it('prevents double sending the same alert when flush is triggered concurrently', async () => {
    let resolveSend: (res: SendAlertResult) => void = () => {};
    let notifySendStarted: () => void = () => {};
    const sendStarted = new Promise<void>((resolve) => {
      notifySendStarted = resolve;
    });
    let sendCalls = 0;
    const harness = createFakePorts({
      online: true,
      sendHandler: () => {
        sendCalls += 1;
        notifySendStarted();
        return new Promise((resolve) => {
          resolveSend = resolve;
        });
      },
    });

    const queue = createAlertQueue(harness.ports);
    await queue.hydrate();
    await queue.enqueuePanic();

    // Trigger overlapping flushes while the first request is in flight
    const p1 = queue.flush();
    const p2 = queue.flush();
    await sendStarted;

    expect(sendCalls).toBe(1);

    resolveSend({
      kind: 'accepted',
      ack: { alertId: 'srv-1', receivedAt: 1_000_200 },
    });
    await Promise.all([p1, p2]);

    expect(sendCalls).toBe(1);
    expect(queue.getSnapshot().alerts[0]?.state).toBe('delivered');
    queue.dispose();
  });

  it('reloads and delivers pending alerts after app restart', async () => {
    const crashedMidFlight: PanicAlert = {
      id: 'persisted-uuid-1',
      citizenId: 'citizen-1',
      createdAt: 900_000,
      location: { lat: 30.31, lng: 78.03 },
      state: 'sending',
      attempts: 1,
      nextAttemptAt: null,
      serverAlertId: null,
      serverReceivedAt: null,
    };

    const harness = createFakePorts({
      initialStorage: [crashedMidFlight],
      online: true,
    });

    const queue = createAlertQueue(harness.ports);
    await queue.hydrate();
    await jest.advanceTimersByTimeAsync(0);

    const alert = queue.getSnapshot().alerts[0];
    expect(alert?.id).toBe('persisted-uuid-1');
    expect(alert?.state).toBe('delivered');
    expect(alert?.serverAlertId).toBe('srv-persisted-uuid-1');
    queue.dispose();
  });

  it('pauses sending while offline and flushes immediately when connectivity returns', async () => {
    let sendCalls = 0;
    const harness = createFakePorts({
      online: false,
      sendHandler: async (alert) => {
        sendCalls += 1;
        return {
          kind: 'accepted',
          ack: { alertId: `srv-${alert.id}`, receivedAt: 1_000_500 },
        };
      },
    });

    const queue = createAlertQueue(harness.ports);
    await queue.hydrate();
    await queue.enqueuePanic();
    await jest.advanceTimersByTimeAsync(5000);

    expect(sendCalls).toBe(0);
    expect(queue.getSnapshot().alerts[0]?.state).toBe('pending');

    // Connectivity returns -> immediate flush
    harness.setOnline(true);
    await jest.advanceTimersByTimeAsync(0);

    expect(sendCalls).toBe(1);
    expect(queue.getSnapshot().alerts[0]?.state).toBe('delivered');
    queue.dispose();
  });

  it('coalesces repeated panic taps while an alert is already pending or sending for the same citizenId', async () => {
    let sendCalls = 0;
    const harness = createFakePorts({
      online: false,
      sendHandler: async (alert) => {
        sendCalls += 1;
        return {
          kind: 'accepted',
          ack: { alertId: `srv-${alert.id}`, receivedAt: 1_000_500 },
        };
      },
    });

    const queue = createAlertQueue(harness.ports, { citizenId: 'citizen-42' });
    await queue.hydrate();

    const first = await queue.enqueuePanic();
    const second = await queue.enqueuePanic();
    const third = await queue.enqueuePanic();

    expect(first.citizenId).toBe('citizen-42');
    expect(second.id).toBe(first.id);
    expect(third.id).toBe(first.id);
    expect(queue.getSnapshot().alerts).toHaveLength(1);
    expect(harness.getPersisted()).toHaveLength(1);

    harness.setOnline(true);
    await jest.advanceTimersByTimeAsync(0);

    expect(sendCalls).toBe(1);
    queue.dispose();
  });

  it('coalesces taps within post-delivery cooldown and allows a new alert once cooldown expires', async () => {
    const harness = createFakePorts({ online: true });
    const queue = createAlertQueue(harness.ports, {
      citizenId: 'citizen-42',
      dedupCooldownMs: 10_000,
    });
    await queue.hydrate();

    const first = await queue.enqueuePanic();
    await jest.advanceTimersByTimeAsync(0);
    expect(queue.getSnapshot().alerts[0]?.state).toBe('delivered');

    // Within 10s cooldown -> coalesced to the existing delivered alert
    harness.advanceNow(3_000);
    const duringCooldown = await queue.enqueuePanic();
    expect(duringCooldown.id).toBe(first.id);
    expect(queue.getSnapshot().alerts).toHaveLength(1);

    // After 10s cooldown -> creates a new alert
    harness.advanceNow(8_000);
    const afterCooldown = await queue.enqueuePanic();
    expect(afterCooldown.id).not.toBe(first.id);
    expect(queue.getSnapshot().alerts).toHaveLength(2);
    queue.dispose();
  });
});
