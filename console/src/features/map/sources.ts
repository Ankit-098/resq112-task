import type { AmbulanceView } from '@/features/ambulances/model/types';
import type { Incident } from '@/features/incidents/model/types';

export const INCIDENTS_SOURCE_ID = 'incidents-source';
export const AMBULANCES_SOURCE_ID = 'ambulances-source';

export interface GeoJsonFeatureCollection {
  readonly type: 'FeatureCollection';
  readonly features: readonly unknown[];
}

/** TODO: implement GeoJSON builder for open incidents */
export function buildIncidentsGeoJson(
  _incidents: readonly Incident[],
  _selectedId: string | null,
): GeoJsonFeatureCollection {
  throw new Error('Not implemented');
}

/** TODO: implement GeoJSON builder for ambulances including stale flag */
export function buildAmbulancesGeoJson(
  _ambulances: readonly AmbulanceView[],
): GeoJsonFeatureCollection {
  throw new Error('Not implemented');
}
