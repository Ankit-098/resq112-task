import type { Storage } from '../queue/ports';

/** TODO: implement AsyncStorage adapter for persisting PanicAlert queue */
export function createAsyncStorageAdapter(_storageKey = 'resq112.panic.alerts'): Storage {
  throw new Error('Not implemented');
}
