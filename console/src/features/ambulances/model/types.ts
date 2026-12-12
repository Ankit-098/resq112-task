import type { z } from 'zod';
import type { AmbulanceSchema } from './schemas';

export type Ambulance = z.infer<typeof AmbulanceSchema>;

export interface AmbulanceView extends Ambulance {
  readonly isStale: boolean;
}

export interface AmbulancesState {
  readonly byId: Readonly<Record<string, Ambulance>>;
}

export type AmbulancesAction =
  | { readonly type: 'snapshot'; readonly ambulances: readonly Ambulance[] }
  | { readonly type: 'position'; readonly ambulance: Ambulance };
