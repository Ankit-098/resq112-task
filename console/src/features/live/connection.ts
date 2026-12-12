export type ConnectionState = 'connecting' | 'connected' | 'reconnecting' | 'closed';

export interface WebSocketLike {
  readonly readyState: number;
  onopen: (() => void) | null;
  onmessage: ((event: { readonly data: unknown }) => void) | null;
  onclose: (() => void) | null;
  onerror: (() => void) | null;
  close: () => void;
}

export interface ConnectionPorts {
  readonly createSocket: (url: string) => WebSocketLike;
  readonly setTimeout: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  readonly clearTimeout: (id: ReturnType<typeof setTimeout>) => void;
  readonly random: () => number;
}

export interface LiveConnection {
  start: () => void;
  stop: () => void;
}

/** TODO: implement reconnecting WebSocket connection with backoff and jitter */
export function createLiveConnection(_options: {
  readonly url: string;
  readonly ports: ConnectionPorts;
  readonly onMessage: (raw: unknown) => void;
  readonly onStateChange: (state: ConnectionState) => void;
  readonly onReconnected: () => void;
}): LiveConnection {
  throw new Error('Not implemented');
}
