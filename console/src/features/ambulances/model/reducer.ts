import type { Ambulance, AmbulancesAction, AmbulancesState } from './types';

export const initialAmbulancesState: AmbulancesState = {
  byId: {},
};

function mergeAmbulance(
  byId: Record<string, Ambulance>,
  incoming: Ambulance,
): boolean {
  const existing = byId[incoming.id];
  // Ambulances carry updatedAt instead of a version counter; drop delayed older positions.
  if (existing && incoming.updatedAt <= existing.updatedAt) {
    return false;
  }
  byId[incoming.id] = incoming;
  return true;
}

export function ambulancesReducer(
  state: AmbulancesState,
  action: AmbulancesAction,
): AmbulancesState {
  if (action.type === 'position') {
    const existing = state.byId[action.ambulance.id];
    if (existing && action.ambulance.updatedAt <= existing.updatedAt) {
      return state;
    }
    return {
      byId: {
        ...state.byId,
        [action.ambulance.id]: action.ambulance,
      },
    };
  }

  const nextById: Record<string, Ambulance> = { ...state.byId };
  let changed = false;
  for (const ambulance of action.ambulances) {
    if (mergeAmbulance(nextById, ambulance)) {
      changed = true;
    }
  }
  return changed ? { byId: nextById } : state;
}
