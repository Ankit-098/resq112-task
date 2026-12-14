import { useEffect, useMemo } from 'react';
import type maplibregl from 'maplibre-gl';
import { selectAmbulanceViews } from '@/features/ambulances/model/selectors';
import { useAmbulancesStore } from '@/features/ambulances/store';
import { selectOpenIncidentQueue } from '@/features/incidents/model/selectors';
import { useIncidentsStore } from '@/features/incidents/store';
import { useSelectionStore } from '@/features/selection/store';
import { useNow } from '@/shared/hooks/useNow';
import { INCIDENTS_CIRCLE_LAYER_ID } from './layers';
import {
  AMBULANCES_SOURCE_ID,
  buildAmbulancesGeoJson,
  buildIncidentsGeoJson,
  INCIDENTS_SOURCE_ID,
} from './sources';

function isGeoJsonSource(
  source: ReturnType<maplibregl.Map['getSource']>,
): source is maplibregl.GeoJSONSource {
  return Boolean(source && 'setData' in source && typeof source.setData === 'function');
}

/**
 * Synchronizes incident/ambulance stores and incident selection bidirectionally
 * with MapLibre GeoJSON sources and map click interactions.
 */
export function useMapSync(map: maplibregl.Map | null, isLoaded: boolean): void {
  const incidentsById = useIncidentsStore((s) => s.byId);
  const ambulancesById = useAmbulancesStore((s) => s.byId);
  const selectedIncidentId = useSelectionStore((s) => s.selectedIncidentId);
  const nowMs = useNow(1000);

  const openIncidents = useMemo(
    () => selectOpenIncidentQueue({ byId: incidentsById }),
    [incidentsById],
  );
  const ambulanceViews = useMemo(
    () => selectAmbulanceViews({ byId: ambulancesById }, nowMs),
    [ambulancesById, nowMs],
  );

  useEffect(() => {
    if (!map || !isLoaded) {
      return;
    }

    const incidentsSource = map.getSource(INCIDENTS_SOURCE_ID);
    if (isGeoJsonSource(incidentsSource)) {
      incidentsSource.setData(buildIncidentsGeoJson(openIncidents, selectedIncidentId));
    }

    const ambulancesSource = map.getSource(AMBULANCES_SOURCE_ID);
    if (isGeoJsonSource(ambulancesSource)) {
      ambulancesSource.setData(buildAmbulancesGeoJson(ambulanceViews));
    }
  }, [map, isLoaded, openIncidents, ambulanceViews, selectedIncidentId]);

  useEffect(() => {
    if (!map || !isLoaded || !selectedIncidentId) {
      return;
    }
    const selected = useIncidentsStore.getState().byId[selectedIncidentId];
    if (selected && selected.status !== 'closed') {
      map.easeTo({ center: [selected.lng, selected.lat], duration: 250 });
    }
  }, [map, isLoaded, selectedIncidentId]);

  useEffect(() => {
    if (!map || !isLoaded) {
      return;
    }

    const handleIncidentClick = (event: maplibregl.MapLayerMouseEvent) => {
      const clickedId = event.features?.[0]?.properties?.['id'];
      if (typeof clickedId === 'string') {
        useSelectionStore.getState().selectIncident(clickedId);
      }
    };

    const handleMouseEnter = () => {
      map.getCanvas().style.cursor = 'pointer';
    };

    const handleMouseLeave = () => {
      map.getCanvas().style.cursor = '';
    };

    map.on('click', INCIDENTS_CIRCLE_LAYER_ID, handleIncidentClick);
    map.on('mouseenter', INCIDENTS_CIRCLE_LAYER_ID, handleMouseEnter);
    map.on('mouseleave', INCIDENTS_CIRCLE_LAYER_ID, handleMouseLeave);

    return () => {
      map.off('click', INCIDENTS_CIRCLE_LAYER_ID, handleIncidentClick);
      map.off('mouseenter', INCIDENTS_CIRCLE_LAYER_ID, handleMouseEnter);
      map.off('mouseleave', INCIDENTS_CIRCLE_LAYER_ID, handleMouseLeave);
    };
  }, [map, isLoaded]);
}
