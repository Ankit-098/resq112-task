import { LiveEventSchema, type LiveEvent } from './events';

const MAX_SEEN_SEQS = 10_000;

export interface EventPipelineState {
  readonly seenSeqs: ReadonlySet<number>;
}

export interface EventPipelineResult {
  readonly nextState: EventPipelineState;
  readonly acceptedEvent: LiveEvent | null;
}

export const initialEventPipelineState: EventPipelineState = {
  seenSeqs: new Set<number>(),
};

function parseRawPayload(rawPayload: unknown): unknown {
  if (typeof rawPayload !== 'string') {
    return rawPayload;
  }
  try {
    return JSON.parse(rawPayload) as unknown;
  } catch {
    return null;
  }
}

export function processRawLiveEvent(
  state: EventPipelineState,
  rawPayload: unknown,
): EventPipelineResult {
  const parsedJson = parseRawPayload(rawPayload);
  const validation = LiveEventSchema.safeParse(parsedJson);
  if (!validation.success) {
    return { nextState: state, acceptedEvent: null };
  }

  const event = validation.data;
  // seq detects exact redeliveries only; out-of-order events remain accepted for entity version checks.
  if (state.seenSeqs.has(event.seq)) {
    return { nextState: state, acceptedEvent: null };
  }

  const nextSeen = new Set(state.seenSeqs);
  nextSeen.add(event.seq);
  if (nextSeen.size > MAX_SEEN_SEQS) {
    const oldest = nextSeen.values().next().value;
    if (oldest !== undefined) {
      nextSeen.delete(oldest);
    }
  }

  return {
    nextState: { seenSeqs: nextSeen },
    acceptedEvent: event,
  };
}
