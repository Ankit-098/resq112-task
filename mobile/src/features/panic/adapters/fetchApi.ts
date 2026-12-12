import type { Api } from '../queue/ports';

/** TODO: implement fetch adapter for POST /alerts with Idempotency-Key and Zod validation */
export function createFetchApiAdapter(_apiUrl: string): Api {
  throw new Error('Not implemented');
}
