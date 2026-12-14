// Shared copy — kept identical between console/src/shared/lib/backoff.test.ts and mobile/src/shared/backoff.test.ts (checked via `npm run check:shared`).
import { computeBackoffMs } from './backoff';

describe('computeBackoffMs', () => {
  it('doubles delay exponentially with each attempt starting from baseMs', () => {
    const opts = { baseMs: 500, maxMs: 10_000, jitterRatio: 0 };
    expect(computeBackoffMs(0, opts, () => 0.5)).toBe(500);
    expect(computeBackoffMs(1, opts, () => 0.5)).toBe(1000);
    expect(computeBackoffMs(2, opts, () => 0.5)).toBe(2000);
    expect(computeBackoffMs(3, opts, () => 0.5)).toBe(4000);
  });

  it('caps delay at maxMs', () => {
    const opts = { baseMs: 500, maxMs: 3000, jitterRatio: 0 };
    expect(computeBackoffMs(5, opts, () => 0.5)).toBe(3000);
    expect(computeBackoffMs(10, opts, () => 0.5)).toBe(3000);
  });

  it('applies bounded jitter using the injected random source', () => {
    const opts = { baseMs: 1000, maxMs: 10_000, jitterRatio: 0.25 };
    // random = 0 -> -jitterRatio (-25%): 750
    expect(computeBackoffMs(0, opts, () => 0)).toBe(750);
    // random = 0.5 -> 0% offset: 1000
    expect(computeBackoffMs(0, opts, () => 0.5)).toBe(1000);
    // random = 1 -> +jitterRatio (+25%): 1250
    expect(computeBackoffMs(0, opts, () => 1)).toBe(1250);
  });

  it('treats negative attempt numbers as attempt 0 and clamps result >= 0', () => {
    const opts = { baseMs: 500, maxMs: 5000, jitterRatio: 0.2 };
    expect(computeBackoffMs(-3, opts, () => 0.5)).toBe(500);
  });
});
