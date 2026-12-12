describe('getAlertStatusLabel', () => {
  it.todo('returns "Saved, not yet delivered" for persisted pending alerts');
  it.todo('returns "Sending" while an alert upload is in flight');
  it.todo('returns "Delivered" only when serverAlertId from a 202 response is present');
  it.todo('never returns "Delivered" before a 202 confirmation');
});
