import { z } from 'zod';
import type { Incident } from '../model/types';

export const ClaimConflict409Schema = z.object({
  title: z.string(),
  claimedBy: z.string(),
});

export const ClaimPrecondition412Schema = z.object({
  title: z.string(),
  version: z.number().int().nonnegative(),
});

export type ClaimConflict409 = z.infer<typeof ClaimConflict409Schema>;
export type ClaimPrecondition412 = z.infer<typeof ClaimPrecondition412Schema>;

export type ClaimResult =
  | { readonly kind: 'ok'; readonly incident: Incident }
  | { readonly kind: 'alreadyClaimed'; readonly title: string; readonly claimedBy: string }
  | { readonly kind: 'changed'; readonly title: string; readonly version: number }
  | { readonly kind: 'notFound'; readonly title: string }
  | { readonly kind: 'networkError'; readonly message: string };

/** TODO: implement GET /incidents with Zod validation */
export async function fetchIncidents(
  _apiUrl: string,
  _signal?: AbortSignal,
): Promise<readonly Incident[]> {
  throw new Error('Not implemented');
}

/** TODO: implement POST /incidents/:id/claim with If-Match and typed ClaimResult */
export async function claimIncident(
  _apiUrl: string,
  _params: {
    readonly id: string;
    readonly version: number;
    readonly operator: string;
  },
): Promise<ClaimResult> {
  throw new Error('Not implemented');
}
