import { z } from 'zod';
import { fetchJson, HttpError, type HttpClient } from '@/shared/lib/http';
import { logConsoleFlow } from '@/shared/lib/logger';
import { IncidentListSchema, IncidentSchema } from '../model/schemas';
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

const ErrorTitleSchema = z.object({ title: z.string() });

export async function fetchIncidents(
  apiUrl: string,
  signal?: AbortSignal,
  client?: HttpClient,
): Promise<readonly Incident[]> {
  logConsoleFlow('API', `-> GET ${apiUrl}/incidents`);
  const raw = await fetchJson<unknown>(`${apiUrl}/incidents`, { signal }, client);
  const parsed = IncidentListSchema.parse(raw);
  logConsoleFlow('API', `<- 200 GET /incidents (${parsed.length} incidents)`);
  return parsed;
}

export async function claimIncident(
  apiUrl: string,
  params: {
    readonly id: string;
    readonly version: number;
    readonly operator: string;
  },
  client?: HttpClient,
): Promise<ClaimResult> {
  logConsoleFlow('Claim', `-> POST /incidents/${params.id.slice(0, 8)}/claim`, {
    ifMatch: params.version,
    operator: params.operator,
  });
  try {
    const raw = await fetchJson<unknown>(
      `${apiUrl}/incidents/${encodeURIComponent(params.id)}/claim`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'If-Match': String(params.version),
        },
        body: JSON.stringify({ operator: params.operator }),
      },
      client,
    );
    const incident = IncidentSchema.parse(raw);
    logConsoleFlow('Claim', `<- 200 Claimed ${incident.id.slice(0, 8)} (v${incident.version})`);
    return { kind: 'ok', incident };
  } catch (error) {
    if (error instanceof HttpError) {
      if (error.status === 409) {
        const parsed = ClaimConflict409Schema.safeParse(error.body);
        if (parsed.success) {
          logConsoleFlow('Claim', `<- 409 Conflict`, parsed.data);
          return {
            kind: 'alreadyClaimed',
            title: parsed.data.title,
            claimedBy: parsed.data.claimedBy,
          };
        }
      }
      if (error.status === 412) {
        const parsed = ClaimPrecondition412Schema.safeParse(error.body);
        if (parsed.success) {
          logConsoleFlow('Claim', `<- 412 Precondition Failed`, parsed.data);
          return {
            kind: 'changed',
            title: parsed.data.title,
            version: parsed.data.version,
          };
        }
      }
      if (error.status === 404) {
        const parsed = ErrorTitleSchema.safeParse(error.body);
        logConsoleFlow('Claim', `<- 404 Not Found`);
        return {
          kind: 'notFound',
          title: parsed.success ? parsed.data.title : 'Incident not found',
        };
      }
      logConsoleFlow('Claim', `<- HTTP ${error.status}`, error.message);
      return { kind: 'networkError', message: error.message };
    }

    const message = error instanceof Error ? error.message : 'Unknown network error';
    logConsoleFlow('Claim', `<- Network error`, message);
    return {
      kind: 'networkError',
      message,
    };
  }
}
