import { fetchJson, type HttpClient } from '@/shared/lib/http';
import { logConsoleFlow } from '@/shared/lib/logger';
import { AmbulanceListSchema } from '../model/schemas';
import type { Ambulance } from '../model/types';

export async function fetchAmbulances(
  apiUrl: string,
  signal?: AbortSignal,
  client?: HttpClient,
): Promise<readonly Ambulance[]> {
  logConsoleFlow('API', `-> GET ${apiUrl}/ambulances`);
  const raw = await fetchJson<unknown>(`${apiUrl}/ambulances`, { signal }, client);
  const parsed = AmbulanceListSchema.parse(raw);
  logConsoleFlow('API', `<- 200 GET /ambulances (${parsed.length} ambulances)`);
  return parsed;
}
