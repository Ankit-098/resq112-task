import { describe, expect, it } from 'vitest';
import { makeAmbulance } from '@/test/fixtures';
import type { AmbulancesState } from './types';
import { selectAmbulanceViews, STALE_AMBULANCE_MS } from './selectors';

describe('ambulances selectors', () => {
  it('marks an ambulance as stale when updatedAt is older than 30 seconds', () => {
    const now = 100_000;
    const state: AmbulancesState = {
      byId: {
        'amb-1': makeAmbulance({ id: 'amb-1', updatedAt: now - STALE_AMBULANCE_MS }),
        'amb-2': makeAmbulance({ id: 'amb-2', updatedAt: now - STALE_AMBULANCE_MS - 1 }),
      },
    };

    const views = selectAmbulanceViews(state, now);
    expect(views.every((v) => v.isStale)).toBe(true);
  });

  it('keeps recently updated ambulances non-stale', () => {
    const now = 100_000;
    const state: AmbulancesState = {
      byId: {
        'amb-4': makeAmbulance({ id: 'amb-4', updatedAt: now - STALE_AMBULANCE_MS + 1 }),
        'amb-5': makeAmbulance({ id: 'amb-5', updatedAt: now }),
      },
    };

    const views = selectAmbulanceViews(state, now);
    expect(views.every((v) => !v.isStale)).toBe(true);
  });
});
