import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createLiveConnection,
  type ConnectionPorts,
  type ConnectionState,
  type WebSocketLike,
} from './connection';

function createFakeSocketHarness() {
  const sockets: Array<WebSocketLike & { emitOpen: () => void; emitClose: () => void; emitMessage: (data: unknown) => void }> = [];

  const ports: ConnectionPorts = {
    createSocket: () => {
      const sock = {
        readyState: 0,
        onopen: null as (() => void) | null,
        onmessage: null as ((event: { readonly data: unknown }) => void) | null,
        onclose: null as (() => void) | null,
        onerror: null as (() => void) | null,
        close: () => {
          sock.readyState = 3;
          sock.onclose?.();
        },
        emitOpen: () => {
          sock.readyState = 1;
          sock.onopen?.();
        },
        emitClose: () => {
          sock.readyState = 3;
          sock.onclose?.();
        },
        emitMessage: (data: unknown) => {
          sock.onmessage?.({ data });
        },
      };
      sockets.push(sock);
      return sock;
    },
    setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimeout: (id) => globalThis.clearTimeout(id),
    random: () => 0.5,
  };

  return { sockets, ports };
}

describe('createLiveConnection', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('transitions to reconnecting and schedules retry with backoff + jitter on socket close', () => {
    const { sockets, ports } = createFakeSocketHarness();
    const states: ConnectionState[] = [];
    const onReconnected = vi.fn();

    const conn = createLiveConnection({
      url: 'ws://localhost:4000/events',
      ports,
      onMessage: vi.fn(),
      onStateChange: (s) => states.push(s),
      onReconnected,
    });

    conn.start();
    expect(states).toEqual(['connecting']);
    sockets[0]?.emitOpen();
    expect(states).toEqual(['connecting', 'connected']);
    expect(onReconnected).not.toHaveBeenCalled();

    // First drop -> reconnecting, retry after 500ms (random = 0.5 => zero jitter offset)
    sockets[0]?.emitClose();
    expect(states.at(-1)).toBe('reconnecting');

    vi.advanceTimersByTime(499);
    expect(sockets).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(sockets).toHaveLength(2);

    // Second drop before open -> backoff doubles to 1000ms
    sockets[1]?.emitClose();
    vi.advanceTimersByTime(999);
    expect(sockets).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(sockets).toHaveLength(3);
  });

  it('invokes onReconnected after re-establishing a dropped connection', () => {
    const { sockets, ports } = createFakeSocketHarness();
    const onReconnected = vi.fn();

    const conn = createLiveConnection({
      url: 'ws://localhost:4000/events',
      ports,
      onMessage: vi.fn(),
      onStateChange: vi.fn(),
      onReconnected,
    });

    conn.start();
    sockets[0]?.emitOpen();
    expect(onReconnected).not.toHaveBeenCalled();

    sockets[0]?.emitClose();
    vi.advanceTimersByTime(500);
    sockets[1]?.emitOpen();

    expect(onReconnected).toHaveBeenCalledTimes(1);
  });

  it('stops reconnecting when stopped cleanly', () => {
    const { sockets, ports } = createFakeSocketHarness();
    const states: ConnectionState[] = [];

    const conn = createLiveConnection({
      url: 'ws://localhost:4000/events',
      ports,
      onMessage: vi.fn(),
      onStateChange: (s) => states.push(s),
      onReconnected: vi.fn(),
    });

    conn.start();
    sockets[0]?.emitOpen();
    sockets[0]?.emitClose();
    conn.stop();

    vi.advanceTimersByTime(60_000);
    expect(sockets).toHaveLength(1);
    expect(states.at(-1)).toBe('closed');
  });
});
