import type { Ambulance } from '@/features/ambulances/model/types';
import type { Incident } from '@/features/incidents/model/types';

export interface ResyncPorts {
  readonly fetchIncidents: (signal: AbortSignal) => Promise<readonly Incident[]>;
  readonly fetchAmbulances: (signal: AbortSignal) => Promise<readonly Ambulance[]>;
  readonly applyIncidentsSnapshot: (incidents: readonly Incident[]) => void;
  readonly applyAmbulancesSnapshot: (ambulances: readonly Ambulance[]) => void;
}

export async function resyncSnapshots(
  ports: ResyncPorts,
  signal: AbortSignal,
): Promise<void> {
  if (signal.aborted) {
    return;
  }

  const [incidents, ambulances] = await Promise.all([
    ports.fetchIncidents(signal),
    ports.fetchAmbulances(signal),
  ]);

  if (signal.aborted) {
    return;
  }

  ports.applyIncidentsSnapshot(incidents);
  ports.applyAmbulancesSnapshot(ambulances);
}
