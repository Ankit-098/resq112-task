import { create } from 'zustand';

export interface SelectionState {
  readonly selectedIncidentId: string | null;
  selectIncident: (id: string | null) => void;
}

export const useSelectionStore = create<SelectionState>()(() => ({
  selectedIncidentId: null,
  selectIncident: () => {
    throw new Error('Not implemented');
  },
}));
