import { useMemo, type KeyboardEvent } from 'react';
import { useSelectionStore } from '@/features/selection/store';
import { useNow } from '@/shared/hooks/useNow';
import { StatusBanner } from '@/shared/ui/StatusBanner';
import { useClaimIncident } from '../hooks/useClaimIncident';
import { selectOpenIncidentQueue } from '../model/selectors';
import { useIncidentsStore } from '../store';
import { IncidentRow } from './IncidentRow';

/**
 * Keyboard-accessible incident queue sorted by priority (P1 first) then age (oldest first).
 */
export function IncidentQueue() {
  const byId = useIncidentsStore((s) => s.byId);
  const selectedIncidentId = useSelectionStore((s) => s.selectedIncidentId);
  const selectIncident = useSelectionStore((s) => s.selectIncident);
  const nowMs = useNow(1000);
  const { claim, claimingId, errorMessage, clearError } = useClaimIncident();

  const queue = useMemo(() => selectOpenIncidentQueue({ byId }), [byId]);

  /**
   * Handles ArrowUp/ArrowDown/Home/End keyboard navigation across open incidents.
   */
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (queue.length === 0) {
      return;
    }
    const currentIndex = queue.findIndex((inc) => inc.id === selectedIncidentId);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = currentIndex < 0 ? 0 : Math.min(queue.length - 1, currentIndex + 1);
      const next = queue[nextIndex];
      if (next) selectIncident(next.id);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = currentIndex <= 0 ? 0 : currentIndex - 1;
      const prev = queue[prevIndex];
      if (prev) selectIncident(prev.id);
    } else if (event.key === 'Home') {
      event.preventDefault();
      const first = queue[0];
      if (first) selectIncident(first.id);
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = queue[queue.length - 1];
      if (last) selectIncident(last.id);
    }
  };

  return (
    <aside className="incident-queue-panel" aria-label="Incident queue panel">
      <header className="incident-queue-panel__header">
        <h2>Open Incidents ({queue.length})</h2>
        <p className="incident-queue-panel__hint">Use Arrow keys to navigate and select</p>
      </header>

      {errorMessage ? (
        <StatusBanner tone="error" message={errorMessage} onDismiss={clearError} />
      ) : null}

      <div
        role="listbox"
        tabIndex={0}
        aria-label="Incident queue"
        aria-activedescendant={
          selectedIncidentId ? `incident-row-${selectedIncidentId}` : undefined
        }
        className="incident-queue"
        onKeyDown={handleKeyDown}
      >
        {queue.length === 0 ? (
          <p className="incident-queue__empty">No open incidents.</p>
        ) : (
          queue.map((incident) => (
            <IncidentRow
              key={incident.id}
              incident={incident}
              nowMs={nowMs}
              selected={incident.id === selectedIncidentId}
              isClaiming={claimingId === incident.id}
              onSelect={selectIncident}
              onClaim={(id, version) => {
                void claim(id, version);
              }}
            />
          ))
        )}
      </div>
    </aside>
  );
}
