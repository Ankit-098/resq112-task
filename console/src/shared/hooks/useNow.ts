import { useEffect, useState } from 'react';

/**
 * Returns the current timestamp in milliseconds and ticks on the given interval
 * so incident ages and ambulance staleness update continuously.
 */
export function useNow(intervalMs = 1000): number {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = globalThis.setInterval(() => {
      setNowMs(Date.now());
    }, intervalMs);

    return () => {
      globalThis.clearInterval(timer);
    };
  }, [intervalMs]);

  return nowMs;
}
