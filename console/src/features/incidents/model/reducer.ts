import type { Incident, IncidentsAction, IncidentsState } from './types';

export const initialIncidentsState: IncidentsState = {
  byId: {},
};

function mergeIncident(
  byId: Record<string, Incident>,
  incoming: Incident,
): boolean {
  const existing = byId[incoming.id];
  // Never overwrite a newer or equal version; closed records stay in byId so stale events cannot resurrect them.
  if (existing && incoming.version <= existing.version) {
    return false;
  }
  byId[incoming.id] = incoming;
  return true;
}

export function incidentsReducer(
  state: IncidentsState,
  action: IncidentsAction,
): IncidentsState {
  if (action.type === 'upsert') {
    const existing = state.byId[action.incident.id];
    if (existing && action.incident.version <= existing.version) {
      return state;
    }
    return {
      byId: {
        ...state.byId,
        [action.incident.id]: action.incident,
      },
    };
  }

  const nextById: Record<string, Incident> = { ...state.byId };
  let changed = false;
  for (const incident of action.incidents) {
    if (mergeIncident(nextById, incident)) {
      changed = true;
    }
  }
  return changed ? { byId: nextById } : state;
}
