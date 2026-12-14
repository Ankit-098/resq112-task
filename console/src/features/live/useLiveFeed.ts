import { useEffect } from 'react';
import { fetchAmbulances } from '@/features/ambulances/api/ambulancesApi';
import { useAmbulancesStore } from '@/features/ambulances/store';
import { fetchIncidents } from '@/features/incidents/api/incidentsApi';
import { useIncidentsStore } from '@/features/incidents/store';
import { config } from '@/shared/config';
import { logConsoleFlow } from '@/shared/lib/logger';
import { createLiveConnection, type WebSocketLike } from './connection';
import { initialEventPipelineState, processRawLiveEvent } from './eventPipeline';
import { useLiveStatusStore } from './liveStatusStore';
import { resyncSnapshots } from './resync';

function adaptBrowserWebSocket(ws: WebSocket): WebSocketLike {
  let onOpenHandler: (() => void) | null = null;
  let onMessageHandler: ((event: { readonly data: unknown }) => void) | null = null;
  let onCloseHandler: (() => void) | null = null;
  let onErrorHandler: (() => void) | null = null;

  return {
    get readyState() {
      return ws.readyState;
    },
    get onopen() {
      return onOpenHandler;
    },
    set onopen(fn) {
      onOpenHandler = fn;
      ws.onopen = fn ? () => fn() : null;
    },
    get onmessage() {
      return onMessageHandler;
    },
    set onmessage(fn) {
      onMessageHandler = fn;
      ws.onmessage = fn ? (event) => fn({ data: event.data }) : null;
    },
    get onclose() {
      return onCloseHandler;
    },
    set onclose(fn) {
      onCloseHandler = fn;
      ws.onclose = fn ? () => fn() : null;
    },
    get onerror() {
      return onErrorHandler;
    },
    set onerror(fn) {
      onErrorHandler = fn;
      ws.onerror = fn ? () => fn() : null;
    },
    close() {
      ws.close();
    },
  };
}

export function useLiveFeed(): void {
  useEffect(() => {
    const lifecycleController = new AbortController();
    let resyncController: AbortController | null = null;
    let pipelineState = initialEventPipelineState;
    let ambulanceUpdatesInWindow = 0;

    const summaryTimer = globalThis.setInterval(() => {
      if (ambulanceUpdatesInWindow > 0) {
        logConsoleFlow('WS', `Processed ${ambulanceUpdatesInWindow} ambulance.position events in last 5s`);
        ambulanceUpdatesInWindow = 0;
      }
    }, 5000);

    const triggerResync = (reason: 'initial' | 'reconnect' = 'initial') => {
      resyncController?.abort();
      const controller = new AbortController();
      resyncController = controller;
      logConsoleFlow('Resync', `Starting ${reason} snapshot resync...`);

      void resyncSnapshots(
        {
          fetchIncidents: (signal) => fetchIncidents(config.apiUrl, signal),
          fetchAmbulances: (signal) => fetchAmbulances(config.apiUrl, signal),
          applyIncidentsSnapshot: (incidents) =>
            useIncidentsStore.getState().applySnapshot(incidents),
          applyAmbulancesSnapshot: (ambulances) =>
            useAmbulancesStore.getState().applySnapshot(ambulances),
        },
        controller.signal,
      )
        .then(() => {
          if (!controller.signal.aborted && !lifecycleController.signal.aborted) {
            const statusStore = useLiveStatusStore.getState();
            statusStore.setLastSyncedAt(Date.now());
            statusStore.setErrorMessage(null);
            logConsoleFlow('Resync', `Completed ${reason} snapshot resync`);
          }
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted || lifecycleController.signal.aborted) {
            return;
          }
          const message =
            error instanceof Error ? error.message : 'Failed to sync dispatch snapshot';
          logConsoleFlow('Resync', `Failed ${reason} snapshot resync`, message);
          useLiveStatusStore.getState().setErrorMessage(message);
        });
    };

    triggerResync('initial');

    const connection = createLiveConnection({
      url: config.wsUrl,
      ports: {
        createSocket: (url) => adaptBrowserWebSocket(new WebSocket(url)),
        setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
        clearTimeout: (id) => globalThis.clearTimeout(id),
        random: () => Math.random(),
      },
      onMessage: (raw) => {
        const result = processRawLiveEvent(pipelineState, raw);
        const event = result.acceptedEvent;
        if (!event) {
          if (result.nextState === pipelineState) {
            logConsoleFlow('WS', 'Dropped duplicate or invalid WS event');
          }
          return;
        }
        pipelineState = result.nextState;

        if (event.type === 'incident.created' || event.type === 'incident.updated') {
          const existing = useIncidentsStore.getState().byId[event.incident.id];
          const isStale = existing !== undefined && event.incident.version <= existing.version;
          logConsoleFlow('Event', `seq=${event.seq} ${event.type}`, {
            id: event.incident.id.slice(0, 8),
            v: event.incident.version,
            status: event.incident.status,
            ignoredAsStale: isStale,
          });
          useIncidentsStore.getState().upsertIncident(event.incident);
        } else {
          ambulanceUpdatesInWindow += 1;
          useAmbulancesStore.getState().upsertPosition(event.ambulance);
        }
      },
      onStateChange: (state) => {
        if (!lifecycleController.signal.aborted) {
          logConsoleFlow('WS', `Connection state -> ${state}`);
          useLiveStatusStore.getState().setConnectionState(state);
        }
      },
      onReconnected: () => triggerResync('reconnect'),
    });

    connection.start();

    return () => {
      globalThis.clearInterval(summaryTimer);
      lifecycleController.abort();
      resyncController?.abort();
      connection.stop();
    };
  }, []);
}
