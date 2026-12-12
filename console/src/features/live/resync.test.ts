import { describe, it } from 'vitest';

describe('resyncSnapshots', () => {
  it.todo('fetches incident and ambulance snapshots on initial load and reconnect');
  it.todo('applies snapshots without overwriting newer versions already received over WebSocket');
  it.todo('cancels in-flight resync requests when aborted');
});
