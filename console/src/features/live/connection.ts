import { computeBackoffMs } from '@/shared/lib/backoff';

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

const RECONNECT_BACKOFF = {
  baseMs: 500,
  maxMs: 10_000,
  jitterRatio: 0.25,
} as const;

export function createLiveConnection(options: {
  readonly url: string;
  readonly ports: ConnectionPorts;
  readonly onMessage: (raw: unknown) => void;
  readonly onStateChange: (state: ConnectionState) => void;
  readonly onReconnected: () => void;
}): LiveConnection {
  const { url, ports, onMessage, onStateChange, onReconnected } = options;

  let stopped = false;
  let started = false;
  let hasConnectedOnce = false;
  let attempt = 0;
  let activeSocket: WebSocketLike | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;

  function clearRetryTimer() {
    if (retryTimer !== null) {
      ports.clearTimeout(retryTimer);
      retryTimer = null;
    }
  }

  function detachSocket(socket: WebSocketLike) {
    socket.onopen = null;
    socket.onmessage = null;
    socket.onclose = null;
    socket.onerror = null;
  }

  function scheduleReconnect() {
    if (stopped || retryTimer !== null) {
      return;
    }
    const delayMs = computeBackoffMs(attempt, RECONNECT_BACKOFF, ports.random);
    attempt += 1;
    onStateChange('reconnecting');
    retryTimer = ports.setTimeout(() => {
      retryTimer = null;
      connect();
    }, delayMs);
  }

  function connect() {
    if (stopped) {
      return;
    }
    if (!hasConnectedOnce && attempt === 0) {
      onStateChange('connecting');
    }

    const socket = ports.createSocket(url);
    activeSocket = socket;

    socket.onopen = () => {
      if (stopped || activeSocket !== socket) {
        return;
      }
      const isReconnect = hasConnectedOnce;
      hasConnectedOnce = true;
      attempt = 0;
      onStateChange('connected');
      if (isReconnect) {
        onReconnected();
      }
    };

    socket.onmessage = (event) => {
      if (stopped || activeSocket !== socket) {
        return;
      }
      onMessage(event.data);
    };

    socket.onerror = () => {
      if (stopped || activeSocket !== socket) {
        return;
      }
      // Ensure errored sockets close cleanly so onclose drives a single reconnect path.
      if (socket.readyState === 0 || socket.readyState === 1) {
        try {
          socket.close();
        } catch {
          // Ignore close errors on already-broken sockets.
        }
      }
    };

    socket.onclose = () => {
      if (activeSocket === socket) {
        detachSocket(socket);
        activeSocket = null;
      }
      if (!stopped) {
        scheduleReconnect();
      }
    };
  }

  return {
    start() {
      if (started) {
        return;
      }
      started = true;
      stopped = false;
      connect();
    },
    stop() {
      stopped = true;
      clearRetryTimer();
      if (activeSocket) {
        const socket = activeSocket;
        activeSocket = null;
        detachSocket(socket);
        try {
          socket.close();
        } catch {
          // Ignore close errors during teardown.
        }
      }
      onStateChange('closed');
    },
  };
}
