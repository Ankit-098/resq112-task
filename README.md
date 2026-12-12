# ResQ112 — Take-Home Assignment

## How to run

### 1. Mock server
```bash
cd mock-server
npm install
npm start
```
Runs REST on `http://localhost:4000` and WebSocket events on `ws://localhost:4000/events` (or from repo root: `npm run mock`).

### 2. Console (Part A)
```bash
cd console
npm install
npm run dev
```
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
- Android emulator connects to `http://10.0.2.2:4000` by default; iOS simulator connects to `http://localhost:4000` (override with `EXPO_PUBLIC_API_URL`).
- Run tests once: `npm test` (or `npm run test:mobile` from root)
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`

## Assumptions
- **Config-driven basemap style (`console/src/features/map/style.ts`)**: MapLibre's basemap style URL is read from `VITE_MAP_STYLE_URL` (with a sensible default) so the map works offline or against a custom tile server without code edits.
- **Add additional assumptions here as features are implemented.**

## What I'd do with more time
- *(To be completed after implementation)*

## Where I used AI
- 
