import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import { logMobileFlow } from '../../../shared/logger';
import type { PanicAlert } from '../domain/types';
import type { Storage } from '../queue/ports';

const StoredAlertSchema = z.object({
  id: z.string().min(1),
  citizenId: z.string().min(1).default('citizen-1'),
  createdAt: z.number().finite(),
  location: z
    .object({
      lat: z.number().finite(),
      lng: z.number().finite(),
    })
    .nullable(),
  state: z.enum(['pending', 'sending', 'delivered']),
  attempts: z.number().int().nonnegative(),
  nextAttemptAt: z.number().finite().nullable(),
  serverAlertId: z.string().nullable(),
  serverReceivedAt: z.number().finite().nullable(),
});

const StoredAlertListSchema = z.array(StoredAlertSchema);

/**
 * Persists and reloads panic alerts in AsyncStorage, validating stored JSON with Zod.
 */
export function createAsyncStorageAdapter(storageKey = 'resq112.panic.alerts'): Storage {
  return {
    async loadAlerts(): Promise<readonly PanicAlert[]> {
      const raw = await AsyncStorage.getItem(storageKey);
      if (!raw) {
        return [];
      }
      try {
        const parsed = StoredAlertListSchema.safeParse(JSON.parse(raw) as unknown);
        const alerts = parsed.success ? parsed.data : [];
        logMobileFlow('Storage', `Loaded ${alerts.length} persisted alert(s) from AsyncStorage`);
        return alerts;
      } catch {
        logMobileFlow('Storage', 'Corrupted AsyncStorage payload, falling back to []');
        return [];
      }
    },

    async saveAlerts(alerts: readonly PanicAlert[]): Promise<void> {
      await AsyncStorage.setItem(storageKey, JSON.stringify(alerts));
      logMobileFlow(
        'Storage',
        `Saved ${alerts.length} alert(s) to AsyncStorage`,
        alerts.map((a) => ({
          id: a.id.slice(0, 8),
          state: a.state,
          attempts: a.attempts,
          serverAlertId: a.serverAlertId ? a.serverAlertId.slice(0, 8) : null,
        })),
      );
    },
  };
}
