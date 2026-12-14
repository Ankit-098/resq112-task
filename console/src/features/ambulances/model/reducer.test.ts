import { describe, expect, it } from 'vitest';
import { makeAmbulance } from '@/test/fixtures';
import { ambulancesReducer, initialAmbulancesState } from './reducer';

describe('ambulancesReducer', () => {
  it('applies a newer ambulance position based on updatedAt', () => {
    const t1 = makeAmbulance({ id: 'amb-1', lng: 78.0, lat: 30.3, updatedAt: 1000 });
    const t2 = makeAmbulance({ id: 'amb-1', lng: 78.1, lat: 30.4, updatedAt: 2000 });

    const s1 = ambulancesReducer(initialAmbulancesState, { type: 'position', ambulance: t1 });
    const s2 = ambulancesReducer(s1, { type: 'position', ambulance: t2 });

    expect(s2.byId['amb-1']).toEqual(t2);
  });

  it('ignores an older ambulance position arriving late', () => {
    const newer = makeAmbulance({ id: 'amb-1', lng: 78.2, updatedAt: 3000 });
    const older = makeAmbulance({ id: 'amb-1', lng: 78.0, updatedAt: 1500 });

    const s1 = ambulancesReducer(initialAmbulancesState, { type: 'position', ambulance: newer });
    const s2 = ambulancesReducer(s1, { type: 'position', ambulance: older });

    expect(s2).toBe(s1);
    expect(s2.byId['amb-1']).toEqual(newer);
  });

  it('merges snapshot without overwriting newer positions already in state', () => {
    const live = makeAmbulance({ id: 'amb-1', lng: 78.5, updatedAt: 5000 });
    const staleSnap = makeAmbulance({ id: 'amb-1', lng: 78.1, updatedAt: 2000 });
    const otherSnap = makeAmbulance({ id: 'amb-2', lng: 78.3, updatedAt: 2500 });

    const s1 = ambulancesReducer(initialAmbulancesState, { type: 'position', ambulance: live });
    const s2 = ambulancesReducer(s1, {
      type: 'snapshot',
      ambulances: [staleSnap, otherSnap],
    });

    expect(s2.byId['amb-1']).toEqual(live);
    expect(s2.byId['amb-2']).toEqual(otherSnap);
  });
});
