import { describe, expect, it } from 'vitest';
import { makeAmbulance, makeIncident } from '@/test/fixtures';
import { buildAmbulancesGeoJson, buildIncidentsGeoJson } from './sources';

describe('map GeoJSON source builders', () => {
  it('builds incident GeoJSON features and marks the selected incident', () => {
    const inc1 = makeIncident({ id: 'inc-1', priority: 1, status: 'new', lng: 78.1, lat: 30.2 });
    const inc2 = makeIncident({
      id: 'inc-2',
      priority: 3,
      status: 'claimed',
      lng: 78.3,
      lat: 30.4,
    });

    const fc = buildIncidentsGeoJson([inc1, inc2], 'inc-2');

    expect(fc.type).toBe('FeatureCollection');
    expect(fc.features).toHaveLength(2);
    expect(fc.features[0]).toMatchObject({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [78.1, 30.2] },
      properties: { id: 'inc-1', priority: 1, status: 'new', selected: false },
    });
    expect(fc.features[1]).toMatchObject({
      properties: { id: 'inc-2', priority: 3, status: 'claimed', selected: true },
    });
  });

  it('builds ambulance GeoJSON features with explicit stale text labels', () => {
    const active = { ...makeAmbulance({ id: 'amb-4', lng: 78.0, lat: 30.3 }), isStale: false };
    const stale = { ...makeAmbulance({ id: 'amb-1', lng: 78.2, lat: 30.5 }), isStale: true };

    const fc = buildAmbulancesGeoJson([active, stale]);

    expect(fc.type).toBe('FeatureCollection');
    expect(fc.features).toHaveLength(2);
    expect(fc.features[0]?.properties).toEqual({
      id: 'amb-4',
      isStale: false,
      label: 'amb-4',
    });
    expect(fc.features[1]?.properties).toEqual({
      id: 'amb-1',
      isStale: true,
      label: 'amb-1 (STALE)',
    });
  });
});
