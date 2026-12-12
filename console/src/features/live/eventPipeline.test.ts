import { describe, it } from 'vitest';

describe('processRawLiveEvent', () => {
  it.todo('drops exact duplicate events sharing the same seq');
  it.todo('accepts out-of-order seq numbers without discarding delayed messages');
  it.todo('rejects malformed payloads that fail Zod validation');
});
