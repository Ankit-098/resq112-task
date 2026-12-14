# Architecture

## Engineering rules

1. **Feature-based folder structure**, not type-based. Each feature owns its model, api, store, hooks, and components.
2. **Pure, framework-free business logic** (no React, no browser or React Native APIs) for reducers, backoff, queue logic, and selectors. React only renders state.
3. **Ports & adapters for side effects**: WebSocket, fetch, storage, timers, connectivity, clock, location, ID generation, and randomness sit behind small interfaces ("ports") and are injected so tests can fake them.
4. **No duplicated logic** within an app: shared helpers (`backoff`, `http`, `time`) live in `shared/lib` (console) or `shared/` (mobile). Cross-app `backoff.ts` is handled via a verified mirror (see below).
5. **TypeScript strict mode, no `any`**: validate API data at the boundary with Zod and derive types from the schemas.
6. **Small files** (aim under 150 lines), clear names, and concise comments explaining *why* on non-obvious logic only.
7. **Colocated tests**: tests live next to the code as `*.test.ts(x)`.

## Domain invariants

- **Version / timestamp monotonicity**: Apply incident events only if `incident.version` is strictly greater than the stored version; apply ambulance position events only if `ambulance.updatedAt` is strictly greater than the stored `updatedAt`.
- **Never delete closed incidents**: Keep closed incidents in state with their latest `version` so late `incident.updated` events or older snapshots can never resurrect them. Selectors filter closed incidents out of the active queue.
- **`seq` is only for exact-duplicate detection, never ordering**: Because the server can delay a message by 1.5s while newer messages arrive earlier, `seq` only identifies exact redeliveries (`seenSeqs`); entity freshness is decided exclusively by `version` (incidents) and `updatedAt` (ambulances).
- **Persist alerts before any network call**: A panic alert must be written to `AsyncStorage` before attempting `POST /alerts`, so killing or crashing the app never loses an alert.
- **Single-citizen double-tap coalescing**: Each alert carries a stable `citizenId`; repeated taps while an alert is `pending`/`sending` or within the post-delivery cooldown coalesce onto the active alert so panicked double-taps do not create duplicate operator incidents.
- **Show `"Delivered"` only after a `202`**: Optimistic delivery is forbidden; only a `202` response containing `{ alertId, receivedAt }` transitions an alert to `"Delivered"`.

## Why `backoff.ts` is mirrored instead of shared via workspaces

`console/` (Vite + React 19) and `mobile/` (Expo + Metro) have independent toolchains and dependency trees. Sharing a single `packages/shared` workspace with Metro requires custom symlink/watchFolders configuration and brittle hoisting rules across React 19 and React Native's React version. Instead, `console/src/shared/lib/backoff.ts` and `mobile/src/shared/backoff.ts` (along with their `backoff.test.ts` suites) are kept as two identical copies with a header comment, and `npm run check:shared` (`scripts/check-shared.mjs`) fails CI and local checks if either file drifts.

## Folder trees

```text
mock-server/
├── mock-server.mjs
└── package.json

console/src/
├── app/
│   ├── App.tsx
│   ├── App.test.tsx
│   ├── AppLayout.tsx
│   └── main.tsx
├── features/
│   ├── a11y/
│   │   ├── LiveAnnouncer.tsx
│   │   └── LiveAnnouncer.test.tsx
│   ├── ambulances/
│   │   ├── api/ambulancesApi.ts
│   │   ├── model/
│   │   │   ├── reducer.ts
│   │   │   ├── reducer.test.ts
│   │   │   ├── schemas.ts
│   │   │   ├── selectors.ts
│   │   │   ├── selectors.test.ts
│   │   │   └── types.ts
│   │   └── store.ts
│   ├── incidents/
│   │   ├── api/incidentsApi.ts
│   │   ├── components/
│   │   │   ├── ClaimButton.tsx
│   │   │   ├── IncidentQueue.tsx
│   │   │   ├── IncidentQueue.test.tsx
│   │   │   └── IncidentRow.tsx
│   │   ├── hooks/
│   │   │   ├── useClaimIncident.ts
│   │   │   └── useNewP1Announcements.ts
│   │   ├── model/
│   │   │   ├── reducer.ts
│   │   │   ├── reducer.test.ts
│   │   │   ├── schemas.ts
│   │   │   ├── selectors.ts
│   │   │   ├── selectors.test.ts
│   │   │   └── types.ts
│   │   └── store.ts
│   ├── live/
│   │   ├── ReconnectBanner.tsx
│   │   ├── connection.ts
│   │   ├── connection.test.ts
│   │   ├── eventPipeline.ts
│   │   ├── eventPipeline.test.ts
│   │   ├── events.ts
│   │   ├── liveStatusStore.ts
│   │   ├── resync.ts
│   │   ├── resync.test.ts
│   │   └── useLiveFeed.ts
│   ├── map/
│   │   ├── MapView.tsx
│   │   ├── layers.ts
│   │   ├── sources.ts
│   │   ├── style.ts
│   │   └── useMapSync.ts
│   └── selection/
│       └── store.ts
├── shared/
│   ├── config.ts
│   ├── hooks/useNow.ts
│   ├── lib/
│   │   ├── backoff.ts
│   │   ├── backoff.test.ts
│   │   ├── http.ts
│   │   └── time.ts
│   └── ui/StatusBanner.tsx
└── test/
    ├── fixtures.ts
    ├── setup.ts
    └── mocks/maplibre-gl.ts

mobile/src/
├── features/
│   └── panic/
│       ├── adapters/
│       │   ├── asyncStorage.ts
│       │   ├── clock.ts
│       │   ├── fetchApi.ts
│       │   ├── location.ts
│       │   ├── netInfoConnectivity.ts
│       │   ├── simulatedOffline.ts
│       │   └── uuid.ts
│       ├── components/
│       │   ├── AlertList.tsx
│       │   ├── OfflineSwitch.tsx
│       │   └── PanicButton.tsx
│       ├── domain/
│       │   ├── status.ts
│       │   ├── status.test.ts
│       │   └── types.ts
│       ├── hooks/useAlertQueue.ts
│       └── queue/
│           ├── alertQueue.ts
│           ├── alertQueue.test.ts
│           └── ports.ts
└── shared/
    ├── backoff.ts
    ├── backoff.test.ts
    └── config.ts
```

## Feature responsibilities & ownership

### Console (`console/`)
- **App shell (`src/app/`)**: Bootstraps React, wires top-level layout and live feed hooks, and renders the split queue/map workspace. Owned by `main.tsx`, `App.tsx`, and `AppLayout.tsx`.
- **Incidents (`src/features/incidents/`)**: Validates incident snapshots and claim responses at the API boundary, maintains pure version-guarded incident state and priority/age queue selectors, and renders the keyboard-accessible queue and claim controls. Owned by `model/` (`schemas.ts`, `types.ts`, `reducer.ts`, `selectors.ts`), `api/incidentsApi.ts`, `store.ts`, `hooks/` (`useClaimIncident.ts`, `useNewP1Announcements.ts`), and `components/` (`IncidentQueue.tsx`, `IncidentRow.tsx`, `ClaimButton.tsx`).
- **Ambulances (`src/features/ambulances/`)**: Validates ambulance snapshots, tracks latest `updatedAt` per unit, and derives stale-unit state (no update for 30s). Owned by `model/` (`schemas.ts`, `types.ts`, `reducer.ts`, `selectors.ts`), `api/ambulancesApi.ts`, and `store.ts`.
- **Selection (`src/features/selection/`)**: Holds the currently selected incident ID so the incident queue and MapLibre map stay synchronized bidirectionally. Owned by `store.ts`.
- **Live feed & resync (`src/features/live/`)**: Validates incoming WebSocket events (`events.ts`), manages reconnection with exponential backoff and jitter (`connection.ts`), deduplicates `seq` and routes events (`eventPipeline.ts`), reconciles REST snapshots on initial load and reconnect (`resync.ts`), tracks connection status (`liveStatusStore.ts`), and connects React via `useLiveFeed.ts` and `ReconnectBanner.tsx`.
- **Map (`src/features/map/`)**: Owns the MapLibre GL JS instance, GeoJSON sources and layers for 40+ moving ambulances and open incidents, config-driven basemap styling, and click/highlight sync with `selection/store.ts`. Owned by `MapView.tsx`, `style.ts`, `sources.ts`, `layers.ts`, and `useMapSync.ts`.
- **Accessibility (`src/features/a11y/`)**: Provides a polite/assertive `aria-live` region (`LiveAnnouncer.tsx`) that announces newly arriving P1 incidents to screen readers without announcing the initial snapshot.
- **Shared (`src/shared/`)**: Houses pure cross-feature utilities (`lib/http.ts`, `lib/backoff.ts`, `lib/time.ts`), shared ticking clock hook (`hooks/useNow.ts`), reusable `ui/StatusBanner.tsx`, and `config.ts`.

### Mobile (`mobile/`)
- **Panic domain (`src/features/panic/domain/`)**: Defines pure alert/status types and derives user-facing status labels (`"Saved, not yet delivered"`, `"Sending"`, `"Delivered"`). Owned by `types.ts` and `status.ts`.
- **Panic queue (`src/features/panic/queue/`)**: Implements the framework-free persistent delivery queue, idempotency-key retries with backoff/jitter, and `subscribe`/`getSnapshot` store contract against injected ports. Owned by `ports.ts` and `alertQueue.ts`.
- **Panic adapters (`src/features/panic/adapters/`)**: Implements concrete side-effect ports for `AsyncStorage`, `fetch` (`POST /alerts`), `NetInfo` composed with the simulated offline toggle, `expo-location`, `expo-crypto` UUIDs, and system clock. Owned by `asyncStorage.ts`, `fetchApi.ts`, `simulatedOffline.ts`, `netInfoConnectivity.ts`, `location.ts`, `uuid.ts`, and `clock.ts`.
- **Panic UI & hooks (`src/features/panic/hooks/`, `components/`)**: Bridges `alertQueue` to React Native via `useSyncExternalStore` (`useAlertQueue.ts`) and renders `PanicButton.tsx`, `AlertList.tsx`, and `OfflineSwitch.tsx`.
- **Mobile shared (`src/shared/`)**: Provides `config.ts` (platform-aware `10.0.2.2:4000` vs `localhost:4000` with env override) and the mirrored `backoff.ts`.
