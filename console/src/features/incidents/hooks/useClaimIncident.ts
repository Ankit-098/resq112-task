import type { ClaimResult } from '../api/incidentsApi';

export interface UseClaimIncidentResult {
  readonly claim: (id: string, version: number) => Promise<ClaimResult>;
  readonly claimingId: string | null;
  readonly errorMessage: string | null;
  readonly clearError: () => void;
}

/** TODO: implement hook coordinating incident claim, optimistic/reconciled state, and 409/412 messages */
export function useClaimIncident(_operator = 'operator-1'): UseClaimIncidentResult {
  return {
    claim: () => Promise.resolve({ kind: 'networkError', message: 'Not implemented' }),
    claimingId: null,
    errorMessage: null,
    clearError: () => {},
  };
}
