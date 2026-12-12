import type { Incident } from '../model/types';

export interface IncidentRowProps {
  readonly incident: Incident;
  readonly nowMs: number;
  readonly selected: boolean;
  readonly onSelect: (id: string) => void;
  readonly onClaim: (id: string, version: number) => void;
}

/** TODO: implement incident row showing priority, ticking age, status, claimedBy, and ClaimButton */
export function IncidentRow({ incident }: IncidentRowProps) {
  return <div>TODO: IncidentRow ({incident.id})</div>;
}
