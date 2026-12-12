import { describe, it } from 'vitest';

describe('incidentsReducer', () => {
  it.todo('applies a newer incident version over an older stored version');
  it.todo('ignores an older incident version arriving after a newer version');
  it.todo('ignores duplicate events carrying the same version');
  it.todo('never resurrects a closed incident from an older update or snapshot');
  it.todo('merges snapshot without overwriting newer versions already in state');
});
