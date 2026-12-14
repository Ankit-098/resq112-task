import { describe, expect, it, vi } from 'vitest';
import { fetchJson, HttpError } from './http';

describe('fetchJson', () => {
  it('returns parsed JSON when response is ok', async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const data = await fetchJson<{ ok: boolean }>('/test', undefined, { fetch: mockFetch });
    expect(data).toEqual({ ok: true });
    expect(mockFetch).toHaveBeenCalledWith('/test', undefined);
  });

  it('throws HttpError with status and body on non-2xx responses', async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ title: 'Already claimed' }), {
          status: 409,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    await expect(
      fetchJson('/incidents/1/claim', { method: 'POST' }, { fetch: mockFetch }),
    ).rejects.toMatchObject({
      name: 'HttpError',
      status: 409,
      body: { title: 'Already claimed' },
    });

    try {
      await fetchJson('/incidents/1/claim', { method: 'POST' }, { fetch: mockFetch });
      expect.unreachable('Expected fetchJson to throw HttpError');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpError);
    }
  });

  it('calls globalThis.fetch with global receiver when no custom client is passed', async () => {
    const strictFetch = vi.fn(function (this: unknown) {
      if (this !== globalThis) {
        throw new TypeError("Failed to execute 'fetch' on 'Window': Illegal invocation");
      }
      return Promise.resolve(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    }) as unknown as typeof globalThis.fetch;

    const originalFetch = globalThis.fetch;
    globalThis.fetch = strictFetch;
    try {
      const data = await fetchJson<{ ok: boolean }>('/incidents');
      expect(data).toEqual({ ok: true });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
