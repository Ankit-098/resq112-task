import type { Incident, IncidentsState } from './types';

/** TODO: implement open incidents selector sorted by priority (P1 first) then oldest createdAt */
export function selectOpenIncidentQueue(_state: IncidentsState): readonly Incident[] {
  throw new Error('Not implemented');
}
