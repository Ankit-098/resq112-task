// Shared copy — kept identical between console/src/shared/lib/backoff.ts and mobile/src/shared/backoff.ts (checked via `npm run check:shared`).

export interface BackoffOptions {
  readonly baseMs: number;
  readonly maxMs: number;
  readonly jitterRatio?: number;
}

export function computeBackoffMs(
  attempt: number,
  options: BackoffOptions,
  random: () => number = Math.random,
): number {
  const safeAttempt = Math.max(0, attempt);
  const exponential = Math.min(options.maxMs, options.baseMs * 2 ** safeAttempt);
  const jitterRatio = options.jitterRatio ?? 0.25;

  if (jitterRatio <= 0) {
    return Math.max(0, Math.round(exponential));
  }

  // Center random in [-1, 1] so jitter symmetrically spreads retries around the target delay.
  const offsetFactor = (random() * 2 - 1) * jitterRatio;
  const jittered = exponential * (1 + offsetFactor);
  return Math.max(0, Math.round(Math.min(options.maxMs, jittered)));
}
