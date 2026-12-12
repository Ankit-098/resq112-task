// Shared copy — kept identical between console/src/shared/lib/backoff.test.ts and mobile/src/shared/backoff.test.ts (checked via `npm run check:shared`).

describe('computeBackoffMs', () => {
  it.todo('doubles delay exponentially with each attempt starting from baseMs');
  it.todo('caps delay at maxMs');
  it.todo('applies bounded jitter using the injected random source');
});
