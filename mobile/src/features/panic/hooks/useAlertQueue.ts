import { useSyncExternalStore } from 'react';
import type { AlertQueue, AlertQueueSnapshot } from '../queue/alertQueue';

const EMPTY_SNAPSHOT: AlertQueueSnapshot = {
  alerts: [],
  hydrated: false,
};

export interface UseAlertQueueResult extends AlertQueueSnapshot {
  readonly triggerPanic: () => Promise<void>;
}

/** TODO: implement hook binding AlertQueue via useSyncExternalStore */
export function useAlertQueue(_queue?: AlertQueue): UseAlertQueueResult {
  const snapshot = useSyncExternalStore(
    () => () => {},
    () => EMPTY_SNAPSHOT,
    () => EMPTY_SNAPSHOT,
  );

  return {
    ...snapshot,
    triggerPanic: async () => {},
  };
}
