import type { PanicAlert } from '../domain/types';
import type { AlertQueuePorts } from './ports';

export interface AlertQueueSnapshot {
  readonly alerts: readonly PanicAlert[];
  readonly hydrated: boolean;
}

export interface AlertQueue {
  hydrate: () => Promise<void>;
  enqueuePanic: () => Promise<PanicAlert>;
  flush: () => Promise<void>;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => AlertQueueSnapshot;
  dispose: () => void;
}

/** TODO: implement offline-safe persistent panic queue with idempotent retries */
export function createAlertQueue(_ports: AlertQueuePorts): AlertQueue {
  throw new Error('Not implemented');
}
