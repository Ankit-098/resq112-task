export interface HttpClient {
  fetch: typeof globalThis.fetch;
}

/** TODO: implement typed JSON fetch wrapper with AbortSignal support */
export async function fetchJson<T>(
  _url: string,
  _init?: RequestInit,
  _client?: HttpClient,
): Promise<T> {
  throw new Error('Not implemented');
}
