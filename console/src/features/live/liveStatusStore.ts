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

export const useLiveStatusStore = create<LiveStatusState>()(() => ({
  connectionState: 'connecting',
  lastSyncedAt: null,
  errorMessage: null,
  setConnectionState: () => {
    throw new Error('Not implemented');
  },
  setLastSyncedAt: () => {
    throw new Error('Not implemented');
  },
  setErrorMessage: () => {
    throw new Error('Not implemented');
  },
}));
