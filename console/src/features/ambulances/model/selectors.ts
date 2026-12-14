import type { AmbulancesState, AmbulanceView } from './types';

export const STALE_AMBULANCE_MS = 30_000;

export function selectAmbulanceViews(
  state: AmbulancesState,
  nowMs: number,
): readonly AmbulanceView[] {
  return Object.values(state.byId).map((ambulance) => ({
    ...ambulance,
    isStale: nowMs - ambulance.updatedAt >= STALE_AMBULANCE_MS,
  }));
}
