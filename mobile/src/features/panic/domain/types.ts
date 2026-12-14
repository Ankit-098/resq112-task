import { z } from 'zod';

export const AlertAckSchema = z.object({
  alertId: z.string().min(1),
  receivedAt: z.number().finite(),
});

export type AlertAck = z.infer<typeof AlertAckSchema>;

export interface AlertLocation {
  readonly lat: number;
  readonly lng: number;
}

export type AlertDeliveryState = 'pending' | 'sending' | 'delivered';

export interface PanicAlert {
  readonly id: string;
  readonly citizenId: string;
  readonly createdAt: number;
  readonly location: AlertLocation | null;
  readonly state: AlertDeliveryState;
  readonly attempts: number;
  readonly nextAttemptAt: number | null;
  readonly serverAlertId: string | null;
  readonly serverReceivedAt: number | null;
}

export type CitizenAlertStatusLabel =
  | 'Saved, not yet delivered'
  | 'Sending'
  | 'Delivered';
