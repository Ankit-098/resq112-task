import { create } from 'zustand';
import type { ConnectionState } from './connection';

export interface LiveStatusState {
  readonly connectionState: ConnectionState;
  readonly lastSyncedAt: number | null;
  readonly errorMessage: string | null;
  setConnectionState: (state: ConnectionState) => void;
  setLastSyncedAt: (timestamp: number) => void;
  setErrorMessage: (message: string | null) => void;
}

export const useLiveStatusStore = create<LiveStatusState>()((set) => ({
  connectionState: 'connecting',
  lastSyncedAt: null,
  errorMessage: null,
  setConnectionState: (connectionState) => set({ connectionState }),
  setLastSyncedAt: (lastSyncedAt) => set({ lastSyncedAt }),
  setErrorMessage: (errorMessage) => set({ errorMessage }),
}));
