import type { Location } from '../queue/ports';

/** TODO: implement expo-location adapter that resolves null on permission denial or timeout */
export function createLocationAdapter(): Location {
  throw new Error('Not implemented');
}
