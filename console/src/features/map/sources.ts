import type { FeatureCollection, Point } from 'geojson';
import type { AmbulanceView } from '@/features/ambulances/model/types';
import type { Incident, IncidentPriority, IncidentStatus } from '@/features/incidents/model/types';

export const INCIDENTS_SOURCE_ID = 'incidents-source';
export const AMBULANCES_SOURCE_ID = 'ambulances-source';

export interface IncidentFeatureProperties {
  readonly id: string;
  readonly priority: IncidentPriority;
  readonly status: IncidentStatus;
  readonly selected: boolean;
}

export interface AmbulanceFeatureProperties {
  readonly id: string;
  readonly isStale: boolean;
  readonly label: string;
}

/**
 * Converts open incidents into a GeoJSON FeatureCollection for MapLibre source updates.
 */
export function buildIncidentsGeoJson(
  incidents: readonly Incident[],
  selectedId: string | null,
): FeatureCollection<Point, IncidentFeatureProperties> {
  return {
    type: 'FeatureCollection',
    features: incidents.map((incident) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [incident.lng, incident.lat],
      },
      properties: {
        id: incident.id,
        priority: incident.priority,
        status: incident.status,
        selected: incident.id === selectedId,
      },
    })),
  };
}

/**
 * Converts ambulance views into a GeoJSON FeatureCollection including explicit `(STALE)` text labels.
 */
export function buildAmbulancesGeoJson(
  ambulances: readonly AmbulanceView[],
): FeatureCollection<Point, AmbulanceFeatureProperties> {
  return {
    type: 'FeatureCollection',
    features: ambulances.map((ambulance) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [ambulance.lng, ambulance.lat],
      },
      properties: {
        id: ambulance.id,
        isStale: ambulance.isStale,
        label: ambulance.isStale ? `${ambulance.id} (STALE)` : ambulance.id,
      },
    })),
  };
}
