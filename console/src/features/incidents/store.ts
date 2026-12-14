import { create } from 'zustand';
import { incidentsReducer, initialIncidentsState } from './model/reducer';
import type { Incident, IncidentsAction, IncidentsState } from './model/types';

export interface IncidentsStore extends IncidentsState {
  dispatch: (action: IncidentsAction) => void;
  applySnapshot: (incidents: readonly Incident[]) => void;
  upsertIncident: (incident: Incident) => void;
}

export const useIncidentsStore = create<IncidentsStore>()((set) => ({
  ...initialIncidentsState,
  dispatch: (action) => set((state) => incidentsReducer(state, action)),
  applySnapshot: (incidents) =>
    set((state) => incidentsReducer(state, { type: 'snapshot', incidents })),
  upsertIncident: (incident) =>
    set((state) => incidentsReducer(state, { type: 'upsert', incident })),
}));
