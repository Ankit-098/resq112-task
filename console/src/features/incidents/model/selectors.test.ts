import { describe, expect, it } from 'vitest';
import { makeIncident } from '@/test/fixtures';
import type { IncidentsState } from './types';
import { selectOpenIncidentQueue } from './selectors';

describe('incidents selectors', () => {
  it('orders open incidents with P1 first through P4 last', () => {
    const state: IncidentsState = {
      byId: {
        p4: makeIncident({ id: 'p4', priority: 4, createdAt: 100 }),
        p1: makeIncident({ id: 'p1', priority: 1, createdAt: 300 }),
        p2: makeIncident({ id: 'p2', priority: 2, createdAt: 200 }),
        p3: makeIncident({ id: 'p3', priority: 3, createdAt: 150 }),
      },
    };

    const queue = selectOpenIncidentQueue(state);
    expect(queue.map((i) => i.id)).toEqual(['p1', 'p2', 'p3', 'p4']);
  });

  it('orders incidents with equal priority oldest createdAt first', () => {
    const state: IncidentsState = {
      byId: {
        newer: makeIncident({ id: 'newer', priority: 1, createdAt: 2000 }),
        oldest: makeIncident({ id: 'oldest', priority: 1, createdAt: 1000 }),
        middle: makeIncident({ id: 'middle', priority: 1, createdAt: 1500 }),
      },
    };

    const queue = selectOpenIncidentQueue(state);
    expect(queue.map((i) => i.id)).toEqual(['oldest', 'middle', 'newer']);
  });

  it('excludes closed incidents from the active queue', () => {
    const state: IncidentsState = {
      byId: {
        open: makeIncident({ id: 'open', status: 'new', priority: 2 }),
        claimed: makeIncident({ id: 'claimed', status: 'claimed', claimedBy: 'op-1', priority: 1 }),
        closed: makeIncident({ id: 'closed', status: 'closed', priority: 1 }),
      },
    };

    const queue = selectOpenIncidentQueue(state);
    expect(queue.map((i) => i.id)).toEqual(['claimed', 'open']);
  });
});
