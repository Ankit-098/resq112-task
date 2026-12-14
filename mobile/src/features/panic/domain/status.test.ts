import type { PanicAlert } from './types';
import { getAlertStatusLabel } from './status';

function makeAlert(overrides: Partial<PanicAlert> = {}): PanicAlert {
  return {
    id: 'uuid-1',
    citizenId: 'citizen-1',
    createdAt: 1_700_000_000_000,
    location: null,
    state: 'pending',
    attempts: 0,
    nextAttemptAt: null,
    serverAlertId: null,
    serverReceivedAt: null,
    ...overrides,
  };
}

describe('getAlertStatusLabel', () => {
  it('returns "Saved, not yet delivered" for persisted pending alerts', () => {
    expect(getAlertStatusLabel(makeAlert({ state: 'pending' }))).toBe(
      'Saved, not yet delivered',
    );
  });

  it('returns "Sending" while an alert upload is in flight', () => {
    expect(getAlertStatusLabel(makeAlert({ state: 'sending' }))).toBe('Sending');
  });

  it('returns "Delivered" only when serverAlertId from a 202 response is present', () => {
    const delivered = makeAlert({
      state: 'delivered',
      serverAlertId: 'srv-202',
      serverReceivedAt: 1_700_000_005_000,
    });
    expect(getAlertStatusLabel(delivered)).toBe('Delivered');
  });

  it('never returns "Delivered" before a 202 confirmation', () => {
    const missingServerAck = makeAlert({
      state: 'delivered',
      serverAlertId: null,
      serverReceivedAt: null,
    });
    expect(getAlertStatusLabel(missingServerAck)).toBe('Saved, not yet delivered');
  });
});
