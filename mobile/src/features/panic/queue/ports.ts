import type { AlertAck, AlertLocation, PanicAlert } from '../domain/types';

export interface Storage {
  loadAlerts: () => Promise<readonly PanicAlert[]>;
  saveAlerts: (alerts: readonly PanicAlert[]) => Promise<void>;
}

export type SendAlertResult =
  | { readonly kind: 'accepted'; readonly ack: AlertAck }
  | { readonly kind: 'retryableError'; readonly status: number }
  | { readonly kind: 'fatalError'; readonly status: number };

export interface Api {
  sendAlert: (alert: PanicAlert) => Promise<SendAlertResult>;
}

export interface Connectivity {
  isOnline: () => Promise<boolean>;
  subscribe: (listener: (online: boolean) => void) => () => void;
}

export interface Location {
  getCurrentLocation: () => Promise<AlertLocation | null>;
}

export interface Clock {
  now: () => number;
  setTimeout: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimeout: (id: ReturnType<typeof setTimeout>) => void;
}

export interface Random {
  next: () => number;
}

export interface Id {
  nextUuid: () => string;
}

export interface AlertQueuePorts {
  readonly storage: Storage;
  readonly api: Api;
  readonly connectivity: Connectivity;
  readonly location: Location;
  readonly clock: Clock;
  readonly random: Random;
  readonly id: Id;
}
