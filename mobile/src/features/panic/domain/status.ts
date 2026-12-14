import type { CitizenAlertStatusLabel, PanicAlert } from './types';

/**
 * Derives the citizen-facing delivery status label from a persisted alert.
 * Never reports "Delivered" unless a server `alertId` from a 202 response is recorded.
 */
export function getAlertStatusLabel(alert: PanicAlert): CitizenAlertStatusLabel {
  if (
    alert.state === 'delivered' &&
    alert.serverAlertId !== null &&
    alert.serverReceivedAt !== null
  ) {
    return 'Delivered';
  }
  if (alert.state === 'sending') {
    return 'Sending';
  }
  return 'Saved, not yet delivered';
}
