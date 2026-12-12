import type { z } from 'zod';
import type {
  IncidentPrioritySchema,
  IncidentSchema,
  IncidentStatusSchema,
} from './schemas';

export type IncidentStatus = z.infer<typeof IncidentStatusSchema>;
export type IncidentPriority = z.infer<typeof IncidentPrioritySchema>;
export type Incident = z.infer<typeof IncidentSchema>;

export interface IncidentsState {
  readonly byId: Readonly<Record<string, Incident>>;
}

export type IncidentsAction =
  | { readonly type: 'snapshot'; readonly incidents: readonly Incident[] }
  | { readonly type: 'upsert'; readonly incident: Incident };
