import { describe, expect, it, vi } from 'vitest';
import { ambulancesReducer, initialAmbulancesState } from '@/features/ambulances/model/reducer';
import { incidentsReducer, initialIncidentsState } from '@/features/incidents/model/reducer';
import { makeAmbulance, makeIncident } from '@/test/fixtures';
import { resyncSnapshots } from './resync';

describe('resyncSnapshots', () => {
  it('fetches incident and ambulance snapshots on initial load and reconnect', async () => {
    const inc = makeIncident({ id: 'inc-1', version: 1 });
    const amb = makeAmbulance({ id: 'amb-1', updatedAt: 1000 });
    const applyIncidentsSnapshot = vi.fn();
    const applyAmbulancesSnapshot = vi.fn();

    const controller = new AbortController();
    await resyncSnapshots(
      {
        fetchIncidents: vi.fn().mockResolvedValue([inc]),
        fetchAmbulances: vi.fn().mockResolvedValue([amb]),
        applyIncidentsSnapshot,
        applyAmbulancesSnapshot,
      },
      controller.signal,
    );

    expect(applyIncidentsSnapshot).toHaveBeenCalledWith([inc]);
    expect(applyAmbulancesSnapshot).toHaveBeenCalledWith([amb]);
  });

  it('applies snapshots without overwriting newer versions already received over WebSocket', async () => {
    let incState = incidentsReducer(initialIncidentsState, {
      type: 'upsert',
      incident: makeIncident({ id: 'inc-1', version: 5, status: 'claimed', claimedBy: 'op-9' }),
    });
    let ambState = ambulancesReducer(initialAmbulancesState, {
      type: 'position',
      ambulance: makeAmbulance({ id: 'amb-1', lng: 78.9, updatedAt: 9000 }),
    });

    const controller = new AbortController();
    await resyncSnapshots(
      {
        fetchIncidents: async () => [makeIncident({ id: 'inc-1', version: 3, status: 'new', claimedBy: null })],
        fetchAmbulances: async () => [makeAmbulance({ id: 'amb-1', lng: 78.1, updatedAt: 4000 })],
        applyIncidentsSnapshot: (incidents) => {
          incState = incidentsReducer(incState, { type: 'snapshot', incidents });
        },
        applyAmbulancesSnapshot: (ambulances) => {
          ambState = ambulancesReducer(ambState, { type: 'snapshot', ambulances });
        },
      },
      controller.signal,
    );

    expect(incState.byId['inc-1']?.version).toBe(5);
    expect(incState.byId['inc-1']?.claimedBy).toBe('op-9');
    expect(ambState.byId['amb-1']?.updatedAt).toBe(9000);
    expect(ambState.byId['amb-1']?.lng).toBe(78.9);
  });

  it('cancels in-flight resync requests when aborted', async () => {
    const controller = new AbortController();
    const applyIncidentsSnapshot = vi.fn();
    const applyAmbulancesSnapshot = vi.fn();

    const pending = resyncSnapshots(
      {
        fetchIncidents: async () => {
          controller.abort();
          return [makeIncident()];
        },
        fetchAmbulances: async () => [makeAmbulance()],
        applyIncidentsSnapshot,
        applyAmbulancesSnapshot,
      },
      controller.signal,
    );

    await pending;
    expect(applyIncidentsSnapshot).not.toHaveBeenCalled();
    expect(applyAmbulancesSnapshot).not.toHaveBeenCalled();
  });
});
