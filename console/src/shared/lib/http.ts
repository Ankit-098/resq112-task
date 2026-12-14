export interface HttpClient {
  fetch: typeof globalThis.fetch;
}

export class HttpError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown, message = `HTTP ${status}`) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.body = body;
  }
}

async function readResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text.length === 0) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

const defaultHttpClient: HttpClient = {
  // Wrap globalThis.fetch so browsers never invoke window.fetch with `this === client` (Illegal invocation).
  fetch: (input, init) => globalThis.fetch(input, init),
};

/**
 * Fetches JSON from `url` and throws `HttpError` on non-2xx HTTP responses.
 */
export async function fetchJson<T>(
  url: string,
  init?: RequestInit,
  client: HttpClient = defaultHttpClient,
): Promise<T> {
  const response = await client.fetch(url, init);
  const body = await readResponseBody(response);

  if (!response.ok) {
    throw new HttpError(response.status, body);
  }

  return body as T;
}
