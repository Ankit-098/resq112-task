import { describe, expect, it } from 'vitest';
import { formatElapsed } from './time';

describe('formatElapsed', () => {
  it('formats sub-minute durations in seconds', () => {
    expect(formatElapsed(10_000, 10_000)).toBe('0s');
    expect(formatElapsed(10_000, 22_400)).toBe('12s');
  });

  it('formats minute durations as minutes and seconds', () => {
    expect(formatElapsed(0, 190_000)).toBe('3m 10s');
  });

  it('formats hour-scale durations cleanly', () => {
    expect(formatElapsed(0, 3_665_000)).toBe('1h 1m');
  });

  it('clamps negative elapsed times caused by clock skew to 0s', () => {
    expect(formatElapsed(20_000, 15_000)).toBe('0s');
  });
});
