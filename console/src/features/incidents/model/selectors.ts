import type { Incident, IncidentsState } from './types';

export function selectOpenIncidentQueue(state: IncidentsState): readonly Incident[] {
  return Object.values(state.byId)
    .filter((incident) => incident.status !== 'closed')
    .sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      if (a.createdAt !== b.createdAt) {
        return a.createdAt - b.createdAt;
      }
      return a.id.localeCompare(b.id);
    });
}
