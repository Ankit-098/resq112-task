import { create } from 'zustand';
import { ambulancesReducer, initialAmbulancesState } from './model/reducer';
import type { Ambulance, AmbulancesAction, AmbulancesState } from './model/types';

export interface AmbulancesStore extends AmbulancesState {
  dispatch: (action: AmbulancesAction) => void;
  applySnapshot: (ambulances: readonly Ambulance[]) => void;
  upsertPosition: (ambulance: Ambulance) => void;
}

export const useAmbulancesStore = create<AmbulancesStore>()((set) => ({
  ...initialAmbulancesState,
  dispatch: (action) => set((state) => ambulancesReducer(state, action)),
  applySnapshot: (ambulances) =>
    set((state) => ambulancesReducer(state, { type: 'snapshot', ambulances })),
  upsertPosition: (ambulance) =>
    set((state) => ambulancesReducer(state, { type: 'position', ambulance })),
}));
