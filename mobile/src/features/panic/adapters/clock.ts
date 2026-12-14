import type { Clock } from '../queue/ports';

/**
 * System clock and timer adapter for production mobile runtime.
 */
export function createClockAdapter(): Clock {
  return {
    now: () => Date.now(),
    setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimeout: (id) => globalThis.clearTimeout(id),
  };
}
