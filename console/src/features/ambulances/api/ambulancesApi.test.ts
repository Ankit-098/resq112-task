import { describe, expect, it, vi } from 'vitest';
import { makeAmbulance } from '@/test/fixtures';
import { fetchAmbulances } from './ambulancesApi';

describe('ambulancesApi', () => {
  it('validates and returns ambulance list from GET /ambulances', async () => {
    const amb = makeAmbulance({ id: 'amb-1', updatedAt: 5000 });
    const mockFetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(JSON.stringify([amb]), { status: 200 }),
    );

    const result = await fetchAmbulances('http://localhost:4000', undefined, { fetch: mockFetch });
    expect(result).toEqual([amb]);
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:4000/ambulances', {
      signal: undefined,
    });
  });

  it('throws when response payload fails Zod schema validation', async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(JSON.stringify([{ id: 'amb-1', lng: 'bad' }]), { status: 200 }),
    );

    await expect(
      fetchAmbulances('http://localhost:4000', undefined, { fetch: mockFetch }),
    ).rejects.toThrow();
  });
});
