import type { IncidentsAction, IncidentsState } from './types';

export const initialIncidentsState: IncidentsState = {
  byId: {},
};

/** TODO: implement pure version-guarded incidents reducer */
export function incidentsReducer(
  _state: IncidentsState,
  _action: IncidentsAction,
): IncidentsState {
  throw new Error('Not implemented');
}
