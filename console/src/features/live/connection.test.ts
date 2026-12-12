import { describe, it } from 'vitest';

describe('createLiveConnection', () => {
  it.todo('transitions to reconnecting and schedules retry with backoff + jitter on socket close');
  it.todo('invokes onReconnected after re-establishing a dropped connection');
  it.todo('stops reconnecting when stopped cleanly');
});
