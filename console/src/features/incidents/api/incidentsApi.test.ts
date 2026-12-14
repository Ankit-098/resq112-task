import { describe, expect, it, vi } from 'vitest';
import { makeIncident } from '@/test/fixtures';
import { claimIncident, fetchIncidents } from './incidentsApi';

describe('incidentsApi', () => {
  it('fetchIncidents validates and returns incident list from GET /incidents', async () => {
    const inc = makeIncident({ id: 'inc-1', version: 2 });
    const mockFetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(JSON.stringify([inc]), { status: 200 }),
    );

    const result = await fetchIncidents('http://localhost:4000', undefined, { fetch: mockFetch });
    expect(result).toEqual([inc]);
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:4000/incidents', { signal: undefined });
  });

  it('claimIncident sends If-Match and returns ok on 200', async () => {
    const updated = makeIncident({ id: 'inc-1', version: 2, status: 'claimed', claimedBy: 'op-1' });
    const mockFetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(JSON.stringify(updated), { status: 200 }),
    );

    const result = await claimIncident(
      'http://localhost:4000',
      { id: 'inc-1', version: 1, operator: 'op-1' },
      { fetch: mockFetch },
    );

    expect(result).toEqual({ kind: 'ok', incident: updated });
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:4000/incidents/inc-1/claim', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'If-Match': '1',
      },
      body: JSON.stringify({ operator: 'op-1' }),
    });
  });

  it('claimIncident returns alreadyClaimed on 409', async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(JSON.stringify({ title: 'Already claimed', claimedBy: 'operator-7' }), {
        status: 409,
      }),
    );

    const result = await claimIncident(
      'http://localhost:4000',
      { id: 'inc-1', version: 1, operator: 'op-1' },
      { fetch: mockFetch },
    );

    expect(result).toEqual({
      kind: 'alreadyClaimed',
      title: 'Already claimed',
      claimedBy: 'operator-7',
    });
  });

  it('claimIncident returns changed on 412', async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({ title: 'Incident changed since you loaded it', version: 3 }),
        { status: 412 },
      ),
    );

    const result = await claimIncident(
      'http://localhost:4000',
      { id: 'inc-1', version: 1, operator: 'op-1' },
      { fetch: mockFetch },
    );

    expect(result).toEqual({
      kind: 'changed',
      title: 'Incident changed since you loaded it',
      version: 3,
    });
  });

  it('claimIncident returns notFound on 404 and networkError on rejection', async () => {
    const mockFetch404 = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(JSON.stringify({ title: 'Incident not found' }), { status: 404 }),
    );
    const res404 = await claimIncident(
      'http://localhost:4000',
      { id: 'missing', version: 1, operator: 'op-1' },
      { fetch: mockFetch404 },
    );
    expect(res404).toEqual({ kind: 'notFound', title: 'Incident not found' });

    const mockFetchErr = vi
      .fn<typeof globalThis.fetch>()
      .mockRejectedValue(new Error('Network down'));
    const resErr = await claimIncident(
      'http://localhost:4000',
      { id: 'inc-1', version: 1, operator: 'op-1' },
      { fetch: mockFetchErr },
    );
    expect(resErr).toEqual({ kind: 'networkError', message: 'Network down' });
  });
});
