/**
 * Lightweight logger for tracing the mobile panic flow in Metro / Expo logs.
 * Suppressed automatically during Jest unit tests.
 */
export function logMobileFlow(scope: string, message: string, meta?: unknown): void {
  if (process.env.NODE_ENV === 'test') {
    return;
  }
  const ts = new Date().toISOString().slice(11, 23);
  if (meta !== undefined) {
    console.info(`[${ts}] [Mobile:${scope}] ${message}`, meta);
  } else {
    console.info(`[${ts}] [Mobile:${scope}] ${message}`);
  }
}
