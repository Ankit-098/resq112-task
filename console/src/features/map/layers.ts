import type { FeatureCollection } from 'geojson';
import type maplibregl from 'maplibre-gl';
import { AMBULANCES_SOURCE_ID, INCIDENTS_SOURCE_ID } from './sources';

export const AMBULANCES_CIRCLE_LAYER_ID = 'ambulances-circles';
export const AMBULANCES_LABEL_LAYER_ID = 'ambulances-labels';
export const INCIDENTS_CIRCLE_LAYER_ID = 'incidents-circles';
export const INCIDENTS_LABEL_LAYER_ID = 'incidents-labels';

const EMPTY_COLLECTION: FeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

/**
 * Registers GeoJSON sources and MapLibre GL layers for ambulances (with stale state)
 * and open incidents (colored by priority with selection highlight ring).
 */
export function registerMapLayers(map: maplibregl.Map): void {
  if (!map.getSource(AMBULANCES_SOURCE_ID)) {
    map.addSource(AMBULANCES_SOURCE_ID, {
      type: 'geojson',
      data: EMPTY_COLLECTION,
    });
  }

  if (!map.getSource(INCIDENTS_SOURCE_ID)) {
    map.addSource(INCIDENTS_SOURCE_ID, {
      type: 'geojson',
      data: EMPTY_COLLECTION,
    });
  }

  if (!map.getLayer(AMBULANCES_CIRCLE_LAYER_ID)) {
    map.addLayer({
      id: AMBULANCES_CIRCLE_LAYER_ID,
      type: 'circle',
      source: AMBULANCES_SOURCE_ID,
      paint: {
        'circle-radius': 6,
        'circle-color': [
          'case',
          ['boolean', ['get', 'isStale'], false],
          '#6b7280',
          '#0284c7',
        ],
        'circle-opacity': ['case', ['boolean', ['get', 'isStale'], false], 0.55, 0.95],
        'circle-stroke-width': 1.5,
        'circle-stroke-color': '#ffffff',
      },
    });
  }

  if (!map.getLayer(AMBULANCES_LABEL_LAYER_ID)) {
    map.addLayer({
      id: AMBULANCES_LABEL_LAYER_ID,
      type: 'symbol',
      source: AMBULANCES_SOURCE_ID,
      layout: {
        'text-field': ['get', 'label'],
        'text-font': ['Noto Sans Regular'],
        'text-size': 11,
        'text-offset': [0, 1.2],
        'text-anchor': 'top',
      },
      paint: {
        'text-color': [
          'case',
          ['boolean', ['get', 'isStale'], false],
          '#4b5563',
          '#0f172a',
        ],
        'text-halo-color': '#ffffff',
        'text-halo-width': 1.2,
      },
    });
  }

  if (!map.getLayer(INCIDENTS_CIRCLE_LAYER_ID)) {
    map.addLayer({
      id: INCIDENTS_CIRCLE_LAYER_ID,
      type: 'circle',
      source: INCIDENTS_SOURCE_ID,
      paint: {
        'circle-radius': ['case', ['boolean', ['get', 'selected'], false], 13, 9],
        'circle-color': [
          'match',
          ['get', 'priority'],
          1,
          '#dc2626',
          2,
          '#ea580c',
          3,
          '#ca8a04',
          '#475569',
        ],
        'circle-stroke-width': ['case', ['boolean', ['get', 'selected'], false], 3, 1.5],
        'circle-stroke-color': [
          'case',
          ['boolean', ['get', 'selected'], false],
          '#facc15',
          '#ffffff',
        ],
      },
    });
  }

  if (!map.getLayer(INCIDENTS_LABEL_LAYER_ID)) {
    map.addLayer({
      id: INCIDENTS_LABEL_LAYER_ID,
      type: 'symbol',
      source: INCIDENTS_SOURCE_ID,
      layout: {
        'text-field': ['concat', 'P', ['to-string', ['get', 'priority']]],
        'text-font': ['Noto Sans Regular'],
        'text-size': 10,
        'text-allow-overlap': true,
      },
      paint: {
        'text-color': '#ffffff',
      },
    });
  }
}
