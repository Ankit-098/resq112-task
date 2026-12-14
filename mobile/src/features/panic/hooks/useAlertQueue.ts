import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { logMobileFlow } from '../../../shared/logger';
import { getAlertStatusLabel } from '../domain/status';
import type { PanicAlert } from '../domain/types';
import type { AlertQueue, AlertQueueSnapshot } from '../queue/alertQueue';

const EMPTY_SNAPSHOT: AlertQueueSnapshot = {
  alerts: [],
  hydrated: false,
};

export interface UseAlertQueueResult extends AlertQueueSnapshot {
  readonly triggerPanic: () => Promise<PanicAlert | null>;
}

/**
 * Subscribes a React Native component to an `AlertQueue` instance via `useSyncExternalStore`
 * and triggers initial storage hydration on mount.
 */
export function useAlertQueue(queue?: AlertQueue): UseAlertQueueResult {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (!queue) {
        return () => {};
      }
      return queue.subscribe(onStoreChange);
    },
    [queue],
  );

  const getSnapshot = useCallback((): AlertQueueSnapshot => {
    return queue ? queue.getSnapshot() : EMPTY_SNAPSHOT;
  }, [queue]);

  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    if (!queue) {
      return;
    }
    logMobileFlow('UI', 'Hydrating persisted alert queue on startup...');
    void queue.hydrate();
  }, [queue]);

  useEffect(() => {
    if (!snapshot.hydrated) {
      return;
    }
    logMobileFlow(
      'UI',
      `Snapshot updated (${snapshot.alerts.length} alert(s))`,
      snapshot.alerts.map((a) => ({
        id: a.id.slice(0, 8),
        label: getAlertStatusLabel(a),
        serverAlertId: a.serverAlertId,
      })),
    );
  }, [snapshot]);

  const triggerPanic = useCallback(async (): Promise<PanicAlert | null> => {
    if (!queue) {
      return null;
    }
    logMobileFlow('UI', 'Panic button pressed -> enqueuePanic()');
    const created = await queue.enqueuePanic();
    logMobileFlow('UI', `Alert ${created.id.slice(0, 8)} persisted and queued`);
    return created;
  }, [queue]);

  return {
    ...snapshot,
    triggerPanic,
  };
}
