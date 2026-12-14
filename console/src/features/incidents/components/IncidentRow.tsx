import { useEffect, useRef } from 'react';
import { formatElapsed } from '@/shared/lib/time';
import { ClockIcon, UserIcon } from '@/shared/ui/Icons';
import type { Incident } from '../model/types';
import { ClaimButton } from './ClaimButton';

export interface IncidentRowProps {
  readonly incident: Incident;
  readonly nowMs: number;
  readonly selected: boolean;
  readonly isClaiming: boolean;
  readonly onSelect: (id: string) => void;
  readonly onClaim: (id: string, version: number) => void;
}

/**
 * Single row in the incident queue displaying priority, ticking age, status, claimant, and Claim button.
 */
export function IncidentRow({
  incident,
  nowMs,
  selected,
  isClaiming,
  onSelect,
  onClaim,
}: IncidentRowProps) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const isClaimed = incident.claimedBy !== null || incident.status === 'claimed';

  useEffect(() => {
    if (selected) {
      rowRef.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [selected]);

  return (
    <div
      ref={rowRef}
      id={`incident-row-${incident.id}`}
      role="option"
      tabIndex={-1}
      aria-selected={selected}
      data-incident-id={incident.id}
      className={`incident-row incident-row--p${incident.priority}${selected ? ' incident-row--selected' : ''}`}
      onClick={() => onSelect(incident.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(incident.id);
        }
      }}
    >
      <div className="incident-row__header">
        <div className="incident-row__title-group">
          <span className={`priority-badge priority-badge--p${incident.priority}`}>
            P{incident.priority}
          </span>
          <span className="incident-row__id">{incident.id.slice(0, 8)}</span>
        </div>
        <span className="incident-row__age">
          <ClockIcon width={12} height={12} />
          {formatElapsed(incident.createdAt, nowMs)}
        </span>
      </div>

      <div className="incident-row__meta">
        <span className={`status-pill status-pill--${incident.status}`}>
          {incident.status}
        </span>
        <span className="incident-row__claimant">
          <UserIcon width={12} height={12} />
          {incident.claimedBy ? `Claimed by ${incident.claimedBy}` : 'Unclaimed'}
        </span>
      </div>

      <div className="incident-row__actions">
        <ClaimButton
          incidentId={incident.id}
          version={incident.version}
          disabled={isClaimed}
          isClaiming={isClaiming}
          onClaim={onClaim}
        />
      </div>
    </div>
  );
}
