export interface ConsoleConfig {
  readonly apiUrl: string;
  readonly wsUrl: string;
  readonly mapStyleUrl: string;
}

export const config: ConsoleConfig = {
  apiUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:4000',
  wsUrl: import.meta.env.VITE_WS_URL ?? 'ws://localhost:4000/events',
  mapStyleUrl:
  import.meta.env.VITE_MAP_STYLE_URL ?? 'https://tiles.openfreemap.org/styles/liberty',
};
