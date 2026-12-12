import type { AmbulancesState, AmbulanceView } from './types';

export const STALE_AMBULANCE_MS = 30_000;

/** TODO: implement selector flagging ambulances stale when nowMs - updatedAt >= STALE_AMBULANCE_MS */
export function selectAmbulanceViews(
  _state: AmbulancesState,
  _nowMs: number,
): readonly AmbulanceView[] {
  throw new Error('Not implemented');
}
