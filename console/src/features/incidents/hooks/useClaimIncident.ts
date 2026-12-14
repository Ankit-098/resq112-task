import { useCallback, useState } from 'react';
import { config } from '@/shared/config';
import { claimIncident, fetchIncidents, type ClaimResult } from '../api/incidentsApi';
import { useIncidentsStore } from '../store';

export interface UseClaimIncidentResult {
  readonly claim: (id: string, version: number) => Promise<ClaimResult>;
  readonly claimingId: string | null;
  readonly errorMessage: string | null;
  readonly clearError: () => void;
}

/**
 * Coordinates claiming an incident with optimistic concurrency (`If-Match`),
 * translating 409/412 conflicts into user-facing messages and refreshing the snapshot.
 */
export function useClaimIncident(operator = 'operator-1'): UseClaimIncidentResult {
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const claim = useCallback(
    async (id: string, version: number): Promise<ClaimResult> => {
      setClaimingId(id);
      setErrorMessage(null);

      try {
        const result = await claimIncident(config.apiUrl, { id, version, operator });

        if (result.kind === 'ok') {
          useIncidentsStore.getState().upsertIncident(result.incident);
          return result;
        }

        if (result.kind === 'alreadyClaimed') {
          setErrorMessage(`Already claimed by ${result.claimedBy}.`);
        } else if (result.kind === 'changed') {
          setErrorMessage(`${result.title} (server v${result.version}). Queue refreshed.`);
        } else if (result.kind === 'notFound') {
          setErrorMessage(result.title);
        } else {
          setErrorMessage(`Claim failed: ${result.message}`);
        }

        // Refresh snapshot on conflict so the UI immediately shows the latest server state.
        if (result.kind === 'alreadyClaimed' || result.kind === 'changed') {
          void fetchIncidents(config.apiUrl)
            .then((incidents) => useIncidentsStore.getState().applySnapshot(incidents))
            .catch(() => {});
        }

        return result;
      } finally {
        setClaimingId((current) => (current === id ? null : current));
      }
    },
    [operator],
  );

  return {
    claim,
    claimingId,
    errorMessage,
    clearError,
  };
}
