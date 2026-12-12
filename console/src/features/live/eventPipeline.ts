import type { LiveEvent } from './events';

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

/** TODO: implement seq-based exact duplicate filter and Zod payload validation */
export function processRawLiveEvent(
  _state: EventPipelineState,
  _rawPayload: unknown,
): EventPipelineResult {
  throw new Error('Not implemented');
}
