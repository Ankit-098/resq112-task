import type { Connectivity } from '../queue/ports';
import type { SimulatedOfflineStore } from './simulatedOffline';

/** TODO: implement Connectivity composing NetInfo and simulatedOffline (online = netInfoOnline && !simulatedOffline) */
export function createNetInfoConnectivityAdapter(
  _simulatedOffline: SimulatedOfflineStore,
): Connectivity {
  throw new Error('Not implemented');
}
