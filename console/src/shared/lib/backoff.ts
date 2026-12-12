// Shared copy — kept identical between console/src/shared/lib/backoff.ts and mobile/src/shared/backoff.ts (checked via `npm run check:shared`).

export interface BackoffOptions {
  readonly baseMs: number;
  readonly maxMs: number;
  readonly jitterRatio?: number;
}

/** TODO: implement exponential backoff with jitter */
export function computeBackoffMs(
  _attempt: number,
  _options: BackoffOptions,
  _random: () => number = Math.random,
): number {
  throw new Error('Not implemented');
}
