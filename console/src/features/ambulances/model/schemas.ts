import { z } from 'zod';

export const AmbulanceSchema = z.object({
  id: z.string().min(1),
  lng: z.number().finite(),
  lat: z.number().finite(),
  updatedAt: z.number().finite(),
});

export const AmbulanceListSchema = z.array(AmbulanceSchema);
