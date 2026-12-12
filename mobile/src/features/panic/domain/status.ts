import type { CitizenAlertStatusLabel, PanicAlert } from './types';

/** TODO: implement pure derivation of citizen-facing status label */
export function getAlertStatusLabel(_alert: PanicAlert): CitizenAlertStatusLabel {
  throw new Error('Not implemented');
}
