import type { Ambulance } from '../model/types';

/** TODO: implement GET /ambulances with Zod validation */
export async function fetchAmbulances(
  _apiUrl: string,
  _signal?: AbortSignal,
): Promise<readonly Ambulance[]> {
  throw new Error('Not implemented');
}
