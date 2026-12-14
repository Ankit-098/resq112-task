import * as ExpoLocation from 'expo-location';
import { logMobileFlow } from '../../../shared/logger';
import type { AlertLocation } from '../domain/types';
import type { Location } from '../queue/ports';

const LOCATION_TIMEOUT_MS = 2500;

/**
 * Reads device coordinates via `expo-location`, resolving `null` on permission denial,
 * timeout, or error so missing location never blocks a panic alert.
 */
export function createLocationAdapter(timeoutMs = LOCATION_TIMEOUT_MS): Location {
  return {
    async getCurrentLocation(): Promise<AlertLocation | null> {
      let timer: ReturnType<typeof setTimeout> | null = null;
      try {
        logMobileFlow('Location', 'Requesting foreground location permission...');
        const permission = await ExpoLocation.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') {
          logMobileFlow('Location', `Permission ${permission.status}; proceeding with null location`);
          return null;
        }

        const positionPromise = ExpoLocation.getCurrentPositionAsync({
          accuracy: ExpoLocation.Accuracy.Balanced,
        });

        const timeoutPromise = new Promise<null>((resolve) => {
          timer = globalThis.setTimeout(() => resolve(null), timeoutMs);
        });

        const position = await Promise.race([positionPromise, timeoutPromise]);
        if (position) {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          logMobileFlow('Location', 'Resolved GPS coordinates', coords);
          return coords;
        }

        // Fall back to the last cached fix if live GPS times out so rapid taps keep location.
        const lastKnown = await ExpoLocation.getLastKnownPositionAsync();
        if (lastKnown) {
          const coords = {
            lat: lastKnown.coords.latitude,
            lng: lastKnown.coords.longitude,
          };
          logMobileFlow('Location', 'Used last known GPS coordinates after timeout', coords);
          return coords;
        }

        logMobileFlow('Location', `Timed out after ${timeoutMs}ms; proceeding with null location`);
        return null;
      } catch (error) {
        logMobileFlow(
          'Location',
          'GPS lookup failed; proceeding with null location',
          error instanceof Error ? error.message : String(error),
        );
        return null;
      } finally {
        if (timer !== null) {
          globalThis.clearTimeout(timer);
        }
      }
    },
  };
}
