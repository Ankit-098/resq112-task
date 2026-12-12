import { z } from 'zod';
import { AmbulanceSchema } from '@/features/ambulances/model/schemas';
import { IncidentSchema } from '@/features/incidents/model/schemas';

const BaseEventFields = {
  seq: z.number().int().positive(),
  at: z.number().finite(),
};

export const IncidentCreatedEventSchema = z.object({
  ...BaseEventFields,
  type: z.literal('incident.created'),
  incident: IncidentSchema,
});

export const IncidentUpdatedEventSchema = z.object({
  ...BaseEventFields,
  type: z.literal('incident.updated'),
  incident: IncidentSchema,
});

export const AmbulancePositionEventSchema = z.object({
  ...BaseEventFields,
  type: z.literal('ambulance.position'),
  ambulance: AmbulanceSchema,
});

export const LiveEventSchema = z.discriminatedUnion('type', [
  IncidentCreatedEventSchema,
  IncidentUpdatedEventSchema,
  AmbulancePositionEventSchema,
]);

export type LiveEvent = z.infer<typeof LiveEventSchema>;
