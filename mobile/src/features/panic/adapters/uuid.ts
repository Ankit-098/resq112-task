import * as ExpoCrypto from 'expo-crypto';
import type { Id } from '../queue/ports';

/**
 * Generates RFC 4122 UUIDs via `expo-crypto` for client-side idempotency keys.
 */
export function createUuidAdapter(): Id {
  return {
    nextUuid(): string {
      return ExpoCrypto.randomUUID();
    },
  };
}
