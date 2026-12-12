describe('createAlertQueue', () => {
  it.todo('persists a panic alert to storage before attempting any network request');
  it.todo('creates the alert even when location is unavailable');
  it.todo('retries 503 responses with exponential backoff and jitter until 202');
  it.todo('stops retrying only after receiving 202 and records server alertId');
  it.todo('prevents double sending the same alert when flush is triggered concurrently');
  it.todo('reloads and delivers pending alerts after app restart');
  it.todo('pauses sending while offline and flushes immediately when connectivity returns');
});
