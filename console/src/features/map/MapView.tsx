import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { registerMapLayers } from './layers';
import { getMapStyleUrl } from './style';
import { useMapSync } from './useMapSync';

const DEHRADUN_CENTRE: [number, number] = [78.0322, 30.3165];

/**
 * Mounts the MapLibre GL JS canvas, wires GeoJSON live rendering, and shows a compact legend.
 */
export function MapView() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mapInstance, setMapInstance] = useState<maplibregl.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const map = new maplibregl.Map({
      container,
      style: getMapStyleUrl(),
      center: DEHRADUN_CENTRE,
      zoom: 11,
    });

    const handleLoad = () => {
      registerMapLayers(map);
      setIsLoaded(true);
    };

    map.on('load', handleLoad);
    setMapInstance(map);

    return () => {
      map.off('load', handleLoad);
      setIsLoaded(false);
      setMapInstance(null);
      map.remove();
    };
  }, []);

  useMapSync(mapInstance, isLoaded);

  return (
    <div className="map-wrapper">
      <div ref={containerRef} className="map-view" aria-label="Live dispatch map" />
      <aside className="map-legend" aria-label="Map legend">
        <span className="map-legend__item">
          <span className="legend-dot legend-dot--p1" /> P1
        </span>
        <span className="map-legend__item">
          <span className="legend-dot legend-dot--p2" /> P2
        </span>
        <span className="map-legend__item">
          <span className="legend-dot legend-dot--p3" /> P3
        </span>
        <span className="map-legend__item">
          <span className="legend-dot legend-dot--p4" /> P4
        </span>
        <span className="map-legend__item">
          <span className="legend-dot legend-dot--amb" /> Unit
        </span>
        <span className="map-legend__item">
          <span className="legend-dot legend-dot--stale" /> Stale (30s+)
        </span>
      </aside>
    </div>
  );
}
