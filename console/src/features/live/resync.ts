import type { Ambulance } from '@/features/ambulances/model/types';
import type { Incident } from '@/features/incidents/model/types';

export interface ResyncPorts {
  readonly fetchIncidents: (signal: AbortSignal) => Promise<readonly Incident[]>;
  readonly fetchAmbulances: (signal: AbortSignal) => Promise<readonly Ambulance[]>;
  readonly applyIncidentsSnapshot: (incidents: readonly Incident[]) => void;
  readonly applyAmbulancesSnapshot: (ambulances: readonly Ambulance[]) => void;
}

/** TODO: implement snapshot resync orchestrator for initial load and reconnect */
export async function resyncSnapshots(
  _ports: ResyncPorts,
  _signal: AbortSignal,
): Promise<void> {
  throw new Error('Not implemented');
}
