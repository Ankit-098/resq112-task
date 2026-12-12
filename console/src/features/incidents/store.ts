import { create } from 'zustand';
import { initialIncidentsState } from './model/reducer';
import type { Incident, IncidentsAction, IncidentsState } from './model/types';

export interface IncidentsStore extends IncidentsState {
  dispatch: (action: IncidentsAction) => void;
  applySnapshot: (incidents: readonly Incident[]) => void;
  upsertIncident: (incident: Incident) => void;
}

export const useIncidentsStore = create<IncidentsStore>()(() => ({
  ...initialIncidentsState,
  dispatch: () => {
    throw new Error('Not implemented');
  },
  applySnapshot: () => {
    throw new Error('Not implemented');
  },
  upsertIncident: () => {
    throw new Error('Not implemented');
  },
}));
