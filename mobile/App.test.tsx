import { AlertAckSchema } from './src/features/panic/domain/types';

describe('mobile scaffold baseline', () => {
  it('validates server 202 ack payload schema', () => {
    const parsed = AlertAckSchema.parse({
      alertId: 'alert-123',
      receivedAt: 1_700_000_000_000,
    });
    expect(parsed.alertId).toBe('alert-123');
  });
});
