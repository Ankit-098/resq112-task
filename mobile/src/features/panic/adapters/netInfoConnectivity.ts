import NetInfo from '@react-native-community/netinfo';
import { logMobileFlow } from '../../../shared/logger';
import type { Connectivity } from '../queue/ports';
import type { SimulatedOfflineStore } from './simulatedOffline';

export interface NetInfoStateLike {
  readonly isConnected: boolean | null;
  readonly isInternetReachable: boolean | null;
}

export interface NetInfoLike {
  fetch: () => Promise<NetInfoStateLike>;
  addEventListener: (listener: (state: NetInfoStateLike) => void) => () => void;
}

function isNetInfoOnline(state: NetInfoStateLike): boolean {
  return state.isConnected === true && state.isInternetReachable !== false;
}

/**
 * Composes device NetInfo connectivity with the simulated offline toggle so
 * `online = netInfoOnline && !simulatedOffline`.
 */
export function createNetInfoConnectivityAdapter(
  simulatedOffline: SimulatedOfflineStore,
  netInfo: NetInfoLike = NetInfo,
): Connectivity {
  let lastNetInfoOnline = true;

  return {
    async isOnline(): Promise<boolean> {
      const state = await netInfo.fetch();
      lastNetInfoOnline = isNetInfoOnline(state);
      const simOffline = simulatedOffline.getSimulatedOffline();
      const online = lastNetInfoOnline && !simOffline;
      logMobileFlow('Connectivity', `isOnline() -> ${online}`, {
        netInfoOnline: lastNetInfoOnline,
        simulatedOffline: simOffline,
      });
      return online;
    },

    subscribe(listener: (online: boolean) => void): () => void {
      const emit = () => {
        const simOffline = simulatedOffline.getSimulatedOffline();
        const online = lastNetInfoOnline && !simOffline;
        logMobileFlow('Connectivity', `Connectivity changed -> ${online}`, {
          netInfoOnline: lastNetInfoOnline,
          simulatedOffline: simOffline,
        });
        listener(online);
      };

      const unsubNetInfo = netInfo.addEventListener((state) => {
        lastNetInfoOnline = isNetInfoOnline(state);
        emit();
      });

      const unsubSimulated = simulatedOffline.subscribe(() => {
        emit();
      });

      return () => {
        unsubNetInfo();
        unsubSimulated();
      };
    },
  };
}
