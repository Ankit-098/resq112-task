import { z } from 'zod';

export const IncidentStatusSchema = z.enum(['new', 'claimed', 'closed']);

export const IncidentPrioritySchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
]);

export const IncidentSchema = z.object({
  id: z.string().min(1),
  version: z.number().int().nonnegative(),
  priority: IncidentPrioritySchema,
  status: IncidentStatusSchema,
  claimedBy: z.string().nullable(),
  lng: z.number().finite(),
  lat: z.number().finite(),
  createdAt: z.number().finite(),
});

export const IncidentListSchema = z.array(IncidentSchema);
