import { logMobileFlow } from '../../../shared/logger';

export interface SimulatedOfflineStore {
  getSimulatedOffline: () => boolean;
  setSimulatedOffline: (offline: boolean) => void;
  subscribe: (listener: () => void) => () => void;
}

/**
 * Creates an in-memory controller for the on-screen "Simulate offline" switch.
 */
export function createSimulatedOfflineStore(initialOffline = false): SimulatedOfflineStore {
  let simulatedOffline = initialOffline;
  const listeners = new Set<() => void>();

  return {
    getSimulatedOffline(): boolean {
      return simulatedOffline;
    },
    setSimulatedOffline(offline: boolean): void {
      if (simulatedOffline === offline) {
        return;
      }
      simulatedOffline = offline;
      logMobileFlow('SimulatedOffline', `Simulate offline switched ${offline ? 'ON' : 'OFF'}`);
      for (const listener of listeners) {
        listener();
      }
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
