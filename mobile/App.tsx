import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { createAsyncStorageAdapter } from './src/features/panic/adapters/asyncStorage';
import { createClockAdapter } from './src/features/panic/adapters/clock';
import { createFetchApiAdapter } from './src/features/panic/adapters/fetchApi';
import { createLocationAdapter } from './src/features/panic/adapters/location';
import { createNetInfoConnectivityAdapter } from './src/features/panic/adapters/netInfoConnectivity';
import { createSimulatedOfflineStore } from './src/features/panic/adapters/simulatedOffline';
import { createUuidAdapter } from './src/features/panic/adapters/uuid';
import { AlertList } from './src/features/panic/components/AlertList';
import { OfflineSwitch } from './src/features/panic/components/OfflineSwitch';
import { PanicButton } from './src/features/panic/components/PanicButton';
import { useAlertQueue } from './src/features/panic/hooks/useAlertQueue';
import { createAlertQueue } from './src/features/panic/queue/alertQueue';
import { config } from './src/shared/config';
import { SYSTEM_FONT } from './src/shared/theme';

const CITIZEN_ID = 'citizen-1';

/**
 * Builds the production mobile panic runtime outside React's render path.
 */
function createPanicRuntime() {
  const simulatedOffline = createSimulatedOfflineStore(false);
  const queue = createAlertQueue(
    {
      storage: createAsyncStorageAdapter(),
      api: createFetchApiAdapter(config.apiUrl),
      connectivity: createNetInfoConnectivityAdapter(simulatedOffline),
      location: createLocationAdapter(),
      clock: createClockAdapter(),
      random: { next: () => Math.random() },
      id: createUuidAdapter(),
    },
    { citizenId: CITIZEN_ID, dedupCooldownMs: 10_000 },
  );
  return { simulatedOffline, queue };
}

/**
 * Root mobile panic screen wiring persistent queue storage, NetInfo + simulated offline,
 * centered radar-animated SOS button, and color-coded alert timeline.
 */
export default function App() {
  const runtime = useMemo(() => createPanicRuntime(), []);

  const [isSimulatedOffline, setIsSimulatedOffline] = useState(() =>
    runtime.simulatedOffline.getSimulatedOffline(),
  );

  useEffect(() => {
    const unsubscribe = runtime.simulatedOffline.subscribe(() => {
      setIsSimulatedOffline(runtime.simulatedOffline.getSimulatedOffline());
    });
    return () => {
      unsubscribe();
      runtime.queue.dispose();
    };
  }, [runtime]);

  const [dedupNotice, setDedupNotice] = useState<string | null>(null);
  const { alerts, hydrated, triggerPanic } = useAlertQueue(runtime.queue);

  const hasSending = alerts.some((a) => a.state === 'sending');
  const hasRetrying = alerts.some((a) => a.state === 'pending' && a.attempts > 0);

  const handlePanicPress = () => {
    const existingIds = new Set(alerts.map((a) => a.id));
    void triggerPanic().then((alert) => {
      if (alert && existingIds.has(alert.id)) {
        setDedupNotice(
          `Active alert (${alert.id.slice(0, 8)}…) already sent`,
        );
      } else {
        setDedupNotice(null);
      }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brandBadge}>
            <Ionicons name="medkit" size={18} color="#ffffff" />
          </View>
          <View>
            <Text style={styles.heading}>ResQ112 Panic</Text>
            <Text style={styles.citizenTag}>Citizen ID: {CITIZEN_ID}</Text>
          </View>
        </View>
        <View
          style={[
            styles.networkPill,
            isSimulatedOffline ? styles.networkPillOffline : styles.networkPillOnline,
          ]}
        >
          <Ionicons
            name={isSimulatedOffline ? 'cloud-offline' : 'wifi'}
            size={13}
            color={isSimulatedOffline ? '#d97706' : '#16a34a'}
          />
          <Text
            style={[
              styles.networkText,
              { color: isSimulatedOffline ? '#92400e' : '#15803d' },
            ]}
          >
            {isSimulatedOffline ? 'Offline' : 'Online'}
          </Text>
        </View>
      </View>

      <OfflineSwitch
        value={isSimulatedOffline}
        onValueChange={(offline) => runtime.simulatedOffline.setSimulatedOffline(offline)}
      />

      <PanicButton
        disabled={!hydrated}
        isSending={hasSending}
        isRetrying={hasRetrying}
        onPress={handlePanicPress}
      />

      {dedupNotice ? <Text style={styles.notice}>{dedupNotice}</Text> : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Alert Queue ({alerts.length})</Text>
      </View>

      <AlertList alerts={alerts} />
      <StatusBar style="dark" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 16,
    paddingTop: 48,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#dc2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontFamily: SYSTEM_FONT,
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  citizenTag: {
    fontFamily: SYSTEM_FONT,
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
  networkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  networkPillOnline: {
    backgroundColor: '#f0fdf4',
    borderColor: '#86efac',
  },
  networkPillOffline: {
    backgroundColor: '#fffbeb',
    borderColor: '#fcd34d',
  },
  networkText: {
    fontFamily: SYSTEM_FONT,
    fontSize: 12,
    fontWeight: '700',
  },
  notice: {
    fontFamily: SYSTEM_FONT,
    fontSize: 12,
    color: '#92400e',
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
  },
  sectionHeader: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: SYSTEM_FONT,
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
