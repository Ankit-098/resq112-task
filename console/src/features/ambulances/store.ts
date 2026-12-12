import { create } from 'zustand';
import { initialAmbulancesState } from './model/reducer';
import type { Ambulance, AmbulancesAction, AmbulancesState } from './model/types';

export interface AmbulancesStore extends AmbulancesState {
  dispatch: (action: AmbulancesAction) => void;
  applySnapshot: (ambulances: readonly Ambulance[]) => void;
  upsertPosition: (ambulance: Ambulance) => void;
}

export const useAmbulancesStore = create<AmbulancesStore>()(() => ({
  ...initialAmbulancesState,
  dispatch: () => {
    throw new Error('Not implemented');
  },
  applySnapshot: () => {
    throw new Error('Not implemented');
  },
  upsertPosition: () => {
    throw new Error('Not implemented');
  },
}));
