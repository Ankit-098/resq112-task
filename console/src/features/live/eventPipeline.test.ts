import { describe, expect, it } from 'vitest';
import { makeAmbulance, makeIncident } from '@/test/fixtures';
import { initialEventPipelineState, processRawLiveEvent } from './eventPipeline';

describe('processRawLiveEvent', () => {
  it('drops exact duplicate events sharing the same seq', () => {
    const payload = JSON.stringify({
      seq: 10,
      at: 1000,
      type: 'incident.created',
      incident: makeIncident({ id: 'inc-1', version: 1 }),
    });

    const first = processRawLiveEvent(initialEventPipelineState, payload);
    expect(first.acceptedEvent?.seq).toBe(10);

    const duplicate = processRawLiveEvent(first.nextState, payload);
    expect(duplicate.acceptedEvent).toBeNull();
    expect(duplicate.nextState).toBe(first.nextState);
  });

  it('accepts out-of-order seq numbers without discarding delayed messages', () => {
    const seq12 = JSON.stringify({
      seq: 12,
      at: 2000,
      type: 'ambulance.position',
      ambulance: makeAmbulance({ id: 'amb-2', updatedAt: 2000 }),
    });
    const delayedSeq11 = JSON.stringify({
      seq: 11,
      at: 1500,
      type: 'incident.updated',
      incident: makeIncident({ id: 'inc-1', version: 2 }),
    });

    const after12 = processRawLiveEvent(initialEventPipelineState, seq12);
    const after11 = processRawLiveEvent(after12.nextState, delayedSeq11);

    expect(after12.acceptedEvent?.type).toBe('ambulance.position');
    expect(after11.acceptedEvent?.type).toBe('incident.updated');
    expect(after11.acceptedEvent?.seq).toBe(11);
  });

  it('rejects malformed payloads that fail Zod validation', () => {
    const badJson = processRawLiveEvent(initialEventPipelineState, '{not-json');
    expect(badJson.acceptedEvent).toBeNull();

    const badShape = processRawLiveEvent(
      initialEventPipelineState,
      JSON.stringify({ seq: 1, at: 1000, type: 'incident.created', incident: { id: '' } }),
    );
    expect(badShape.acceptedEvent).toBeNull();
  });
});
