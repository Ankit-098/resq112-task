import type { PanicAlert } from '../domain/types';
import { createFetchApiAdapter } from './fetchApi';

function makeAlert(): PanicAlert {
  return {
    id: 'idem-uuid-1',
    citizenId: 'citizen-1',
    createdAt: 1_700_000_000_000,
    location: { lat: 30.31, lng: 78.03 },
    state: 'pending',
    attempts: 0,
    nextAttemptAt: null,
    serverAlertId: null,
    serverReceivedAt: null,
  };
}

describe('createFetchApiAdapter', () => {
  it('sends Idempotency-Key header and returns accepted on 202', async () => {
    const mockFetch = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({ alertId: 'srv-1', receivedAt: 1_700_000_001_000 }), {
        status: 202,
      }),
    );
    const api = createFetchApiAdapter('http://localhost:4000', mockFetch);

    const result = await api.sendAlert(makeAlert());
    expect(result).toEqual({
      kind: 'accepted',
      ack: { alertId: 'srv-1', receivedAt: 1_700_000_001_000 },
    });
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:4000/alerts',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Idempotency-Key': 'idem-uuid-1',
        }),
        body: JSON.stringify({
          id: 'idem-uuid-1',
          citizenId: 'citizen-1',
          createdAt: 1_700_000_000_000,
          location: { lat: 30.31, lng: 78.03 },
        }),
      }),
    );
  });

  it('returns retryableError on 503 and network errors', async () => {
    const mock503 = jest
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ title: 'Unavailable' }), { status: 503 }));
    const api503 = createFetchApiAdapter('http://localhost:4000', mock503);
    expect(await api503.sendAlert(makeAlert())).toEqual({
      kind: 'retryableError',
      status: 503,
    });

    const mockErr = jest.fn().mockRejectedValue(new Error('Offline'));
    const apiErr = createFetchApiAdapter('http://localhost:4000', mockErr);
    expect(await apiErr.sendAlert(makeAlert())).toEqual({
      kind: 'retryableError',
      status: 0,
    });
  });
});
