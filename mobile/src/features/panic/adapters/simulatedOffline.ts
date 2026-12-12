export interface SimulatedOfflineStore {
  getSimulatedOffline: () => boolean;
  setSimulatedOffline: (offline: boolean) => void;
  subscribe: (listener: () => void) => () => void;
}

/** TODO: implement simulated offline toggle state */
export function createSimulatedOfflineStore(): SimulatedOfflineStore {
  throw new Error('Not implemented');
}
