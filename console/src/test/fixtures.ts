import type { Ambulance } from '@/features/ambulances/model/types';
import type { Incident } from '@/features/incidents/model/types';

export function makeIncident(overrides: Partial<Incident> = {}): Incident {
  return {
    id: 'inc-1',
    version: 1,
    priority: 2,
    status: 'new',
    claimedBy: null,
    lng: 78.0322,
    lat: 30.3165,
    createdAt: 1_700_000_000_000,
    ...overrides,
  };
}

export function makeAmbulance(overrides: Partial<Ambulance> = {}): Ambulance {
  return {
    id: 'amb-1',
    lng: 78.0322,
    lat: 30.3165,
    updatedAt: 1_700_000_000_000,
    ...overrides,
  };
}
