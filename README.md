# ResQ112 — Take-Home Assignment

Emergency dispatch web console (**Part A**, React 19 + TypeScript + MapLibre GL JS) and offline-safe citizen panic app (**Part B**, Expo + React Native + TypeScript), backed by the provided mock server.

See [ARCHITECTURE.md](ARCHITECTURE.md) for engineering rules, domain invariants, folder ownership, and [ANSWERS.md](ANSWERS.md) for Part C.

## How to run

### 1. Mock server
Requires **Node 20+**.
```bash
cd mock-server
npm install
npm start
```
Or from the repo root: `npm run mock`.
Runs REST on `http://localhost:4000` and WebSocket events on `ws://localhost:4000/events`.

### 2. Console (Part A)
```bash
cd console
npm install
npm run dev
```
- Open the Vite URL shown in the terminal (typically `http://localhost:5173`).
- Optional `.env` overrides (see `console/.env.example`): `VITE_API_URL`, `VITE_WS_URL`, `VITE_MAP_STYLE_URL`.
- Run tests once: `npm test` (or `npm run test:console` from root)
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`
- Build: `npm run build`

### 3. Mobile (Part B)
```bash
cd mobile
npm install
npx expo start
```
- **Android emulator (AVD)** connects to `http://10.0.2.2:4000` automatically.
- **iOS simulator** connects to `http://localhost:4000` automatically.
- **Physical device (Expo Go)**:
  1. Download and install the **Expo Go** app on your phone from the **Google Play Store** (Android) or **App Store** (iOS).
  2. Make sure your phone and PC are on the **same Wi-Fi network**.
  3. Create `mobile/.env` from `mobile/.env.example` with your PC's local IP:
     ```env
     EXPO_PUBLIC_API_URL=http://<YOUR_PC_LAN_IP>:4000
     ```
  4. Start (or restart) Expo with cache cleared:
     ```bash
     npx expo start -c
     ```
  5. Open **Expo Go** on your phone and load the app using either method:
     - **QR code**: Scan the QR code printed in the terminal (Camera app on iOS, or inside Expo Go on Android).
     - **Manual `exp://` URL**: In Expo Go, tap **Enter URL manually**, enter the Metro URL shown in the terminal (for example `exp://<YOUR_PC_LAN_IP>:8081`), and tap **Connect**.
- Run tests once: `npm test` (or `npm run test:mobile` from root)
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`

### Root verification script
```bash
npm run check
```
Runs `check:shared` (verifies mirrored `backoff.ts` / `backoff.test.ts`), plus `typecheck`, `lint`, `test`, and `build` across both apps.

## Assumptions
- **Separate mock server streams for `/alerts` and `/incidents`**: In the provided `mock-server.mjs` (kept unchanged in behavior), `POST /alerts` stores citizen panic acknowledgements separately from `/incidents`, while incident creation/updates are driven by server timers.
- **Default basemap style (`console/src/features/map/style.ts`)**: Uses OpenFreeMap's public `liberty` vector style (`https://tiles.openfreemap.org/styles/liberty`) by default so Dehradun street tiles and symbol labels render without requiring an API key, overridable via `VITE_MAP_STYLE_URL`.
- **Single-citizen identity & panicked double-tap deduplication (`mobile/`)**: Each alert attaches a stable `citizenId` (assumed `"citizen-1"` for the signed-in device; in production this comes from the authenticated user session). If the citizen taps the Panic button repeatedly while an alert is still `pending`/`sending` or within a 10-second post-delivery cooldown window, `alertQueue` coalesces the tap onto the existing active alert so panicked double-taps do not flood different dispatch operators with duplicate incidents. On a production backend, `POST /alerts` would also correlate active alerts by `citizenId` so updates attach to the same open incident.
- **Single-operator identity in console**: Claiming an incident sends `operator: "operator-1"` as the local dispatcher identity (configurable via hook parameter; no login screen was built).
- **Non-blocking GPS timeout (`mobile/src/features/panic/adapters/location.ts`)**: Live GPS lookup uses a 2.5s timeout with a `getLastKnownPositionAsync()` fallback so missing permissions or slow GPS fixes never delay persisting or sending a panic alert.
- **Cross-app `backoff.ts` mirror**: Instead of npm workspaces (which complicate Metro symlink/React hoisting in Expo), `backoff.ts` and `backoff.test.ts` are mirrored between `console` and `mobile` and verified in CI by `scripts/check-shared.mjs`.

## What I'd do with more time
- **Playwright E2E test**: Spin up `mock-server.mjs` and `console` in CI to verify live WS updates, 60s drop recovery, and `409`/`412` claim handling in a real browser.
- **Authentication & operator identity**: Replace the hardcoded `operator-1` name with an authenticated operator session and bearer token header.
- **Background location streaming (Part B+)**: Extend the mobile app with foreground service / background location updates while an alert remains open.

## Where I used AI
- **Bootstrapping folder structure**: Setting up the feature-based directory layout, configuration files, and initial project scaffolding across `console/` and `mobile/`.
- **Writing functions & logic**: Drafting and refining helper functions, queue/reducer logic, and unit test boilerplate.
- **UI changes**: Styling and iterating on UI components, layout, and animations in the web console and React Native mobile screens.
- **Learning & code understanding**: Exploring architectural patterns (such as Ports & Adapters, Zustand subscription scoping, and MapLibre GeoJSON updates) and understanding how the codebase flows end-to-end.
