import type { AmbulancesAction, AmbulancesState } from './types';

export const initialAmbulancesState: AmbulancesState = {
  byId: {},
};

/** TODO: implement pure updatedAt-guarded ambulances reducer */
export function ambulancesReducer(
  _state: AmbulancesState,
  _action: AmbulancesAction,
): AmbulancesState {
  throw new Error('Not implemented');
}
