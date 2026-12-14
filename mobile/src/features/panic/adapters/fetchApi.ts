import { logMobileFlow } from '../../../shared/logger';
import { AlertAckSchema, type PanicAlert } from '../domain/types';
import type { Api, SendAlertResult } from '../queue/ports';

/**
 * Sends panic alerts to `POST /alerts` with `Idempotency-Key: alert.id`
 * and validates 202 confirmation responses with Zod.
 */
export function createFetchApiAdapter(
  apiUrl: string,
  fetchImpl: typeof globalThis.fetch = (input, init) => globalThis.fetch(input, init),
): Api {
  return {
    async sendAlert(alert: PanicAlert): Promise<SendAlertResult> {
      const endpoint = `${apiUrl}/alerts`;
      logMobileFlow('API', `-> POST ${endpoint}`, {
        idempotencyKey: alert.id,
        attempt: alert.attempts + 1,
        location: alert.location,
      });

      try {
        const response = await fetchImpl(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': alert.id,
          },
          body: JSON.stringify({
            id: alert.id,
            citizenId: alert.citizenId,
            createdAt: alert.createdAt,
            location: alert.location,
          }),
        });

        if (response.status === 202) {
          const json = (await response.json()) as unknown;
          const parsed = AlertAckSchema.safeParse(json);
          if (parsed.success) {
            logMobileFlow('API', `<- 202 Accepted for key=${alert.id.slice(0, 8)}`, parsed.data);
            return { kind: 'accepted', ack: parsed.data };
          }
          logMobileFlow('API', `<- 202 Invalid ack payload for key=${alert.id.slice(0, 8)}`, json);
          return { kind: 'retryableError', status: 202 };
        }

        if (response.status === 400) {
          logMobileFlow('API', `<- 400 Bad Request for key=${alert.id.slice(0, 8)}`);
          return { kind: 'fatalError', status: 400 };
        }

        logMobileFlow(
          'API',
          `<- ${response.status} Retryable response for key=${alert.id.slice(0, 8)} (will backoff & retry)`,
        );
        return { kind: 'retryableError', status: response.status };
      } catch (error) {
        logMobileFlow(
          'API',
          `<- Network error sending key=${alert.id.slice(0, 8)} (will backoff & retry)`,
          error instanceof Error ? error.message : String(error),
        );
        return { kind: 'retryableError', status: 0 };
      }
    },
  };
}
