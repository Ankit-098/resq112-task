import { describe, expect, it } from 'vitest';
import { makeIncident } from '@/test/fixtures';
import { incidentsReducer, initialIncidentsState } from './reducer';

describe('incidentsReducer', () => {
  it('applies a newer incident version over an older stored version', () => {
    const v1 = makeIncident({ id: 'inc-1', version: 1, priority: 3 });
    const v2 = makeIncident({ id: 'inc-1', version: 2, priority: 1, status: 'claimed', claimedBy: 'op-1' });

    const s1 = incidentsReducer(initialIncidentsState, { type: 'upsert', incident: v1 });
    const s2 = incidentsReducer(s1, { type: 'upsert', incident: v2 });

    expect(s2.byId['inc-1']).toEqual(v2);
  });

  it('ignores an older incident version arriving after a newer version', () => {
    const v3 = makeIncident({ id: 'inc-1', version: 3, priority: 1 });
    const v2 = makeIncident({ id: 'inc-1', version: 2, priority: 4 });

    const s1 = incidentsReducer(initialIncidentsState, { type: 'upsert', incident: v3 });
    const s2 = incidentsReducer(s1, { type: 'upsert', incident: v2 });

    expect(s2).toBe(s1);
    expect(s2.byId['inc-1']).toEqual(v3);
  });

  it('ignores duplicate events carrying the same version', () => {
    const v2 = makeIncident({ id: 'inc-1', version: 2, status: 'claimed', claimedBy: 'op-1' });
    const s1 = incidentsReducer(initialIncidentsState, { type: 'upsert', incident: v2 });
    const s2 = incidentsReducer(s1, { type: 'upsert', incident: { ...v2 } });

    expect(s2).toBe(s1);
  });

  it('never resurrects a closed incident from an older update or snapshot', () => {
    const closedV5 = makeIncident({ id: 'inc-1', version: 5, status: 'closed' });
    const staleOpenV4 = makeIncident({ id: 'inc-1', version: 4, status: 'new' });

    const s1 = incidentsReducer(initialIncidentsState, { type: 'upsert', incident: closedV5 });
    const s2 = incidentsReducer(s1, { type: 'upsert', incident: staleOpenV4 });
    const s3 = incidentsReducer(s2, { type: 'snapshot', incidents: [staleOpenV4] });

    expect(s2.byId['inc-1']?.status).toBe('closed');
    expect(s3.byId['inc-1']?.status).toBe('closed');
    expect(s3.byId['inc-1']?.version).toBe(5);
  });

  it('merges snapshot without overwriting newer versions already in state', () => {
    const liveV4 = makeIncident({ id: 'inc-1', version: 4, status: 'claimed', claimedBy: 'op-2' });
    const snapV2 = makeIncident({ id: 'inc-1', version: 2, status: 'new', claimedBy: null });
    const snapNew = makeIncident({ id: 'inc-2', version: 1, status: 'new' });

    const s1 = incidentsReducer(initialIncidentsState, { type: 'upsert', incident: liveV4 });
    const s2 = incidentsReducer(s1, { type: 'snapshot', incidents: [snapV2, snapNew] });

    expect(s2.byId['inc-1']).toEqual(liveV4);
    expect(s2.byId['inc-2']).toEqual(snapNew);
  });
});
