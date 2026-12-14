import { createNetInfoConnectivityAdapter } from './netInfoConnectivity';
import { createSimulatedOfflineStore } from './simulatedOffline';

describe('createNetInfoConnectivityAdapter', () => {
  it('composes NetInfo reachability with simulatedOffline toggle', async () => {
    let netInfoOnline = true;
    let netInfoListener: (state: {
      isConnected: boolean | null;
      isInternetReachable: boolean | null;
    }) => void = () => {};

    const simulated = createSimulatedOfflineStore();
    const connectivity = createNetInfoConnectivityAdapter(simulated, {
      fetch: async () => ({ isConnected: netInfoOnline, isInternetReachable: netInfoOnline }),
      addEventListener: (listener) => {
        netInfoListener = listener;
        return () => {
          netInfoListener = () => {};
        };
      },
    });

    const observed: boolean[] = [];
    const unsubscribe = connectivity.subscribe((online) => observed.push(online));

    expect(await connectivity.isOnline()).toBe(true);

    // Flip simulated offline ON -> overall connectivity becomes false
    simulated.setSimulatedOffline(true);
    expect(await connectivity.isOnline()).toBe(false);

    // Device drops offline while simulated offline is ON -> stays false
    netInfoOnline = false;
    netInfoListener({ isConnected: false, isInternetReachable: false });
    expect(await connectivity.isOnline()).toBe(false);

    // Device comes back online while simulated offline is still ON -> still false
    netInfoOnline = true;
    netInfoListener({ isConnected: true, isInternetReachable: true });
    expect(await connectivity.isOnline()).toBe(false);

    // Flip simulated offline OFF -> back online
    simulated.setSimulatedOffline(false);
    expect(await connectivity.isOnline()).toBe(true);
    expect(observed).toEqual([false, false, false, true]);

    unsubscribe();
  });
});
