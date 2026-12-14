/**
 * Lightweight browser logger for tracing live sync and claim flows in DevTools.
 * Suppressed automatically during Vitest runs.
 */
export function logConsoleFlow(scope: string, message: string, meta?: unknown): void {
  if (import.meta.env.MODE === 'test') {
    return;
  }
  const ts = new Date().toISOString().slice(11, 23);
  if (meta !== undefined) {
    console.info(`[${ts}] [Console:${scope}] ${message}`, meta);
  } else {
    console.info(`[${ts}] [Console:${scope}] ${message}`);
  }
}
