import { useEffect, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Animated, FlatList, StyleSheet, Text, View } from 'react-native';
import { SYSTEM_FONT } from '../../../shared/theme';
import { getAlertStatusLabel } from '../domain/status';
import type { CitizenAlertStatusLabel, PanicAlert } from '../domain/types';

export interface AlertListProps {
  readonly alerts: readonly PanicAlert[];
}

interface StatusTheme {
  readonly border: string;
  readonly badgeBg: string;
  readonly badgeText: string;
  readonly accentBg: string;
  readonly icon: 'checkmark-circle' | 'cloud-upload' | 'refresh' | 'time';
}

function getStatusTheme(alert: PanicAlert, statusLabel: CitizenAlertStatusLabel): StatusTheme {
  if (statusLabel === 'Delivered') {
    return {
      border: '#22c55e',
      badgeBg: '#dcfce7',
      badgeText: '#15803d',
      accentBg: '#f0fdf4',
      icon: 'checkmark-circle',
    };
  }
  if (statusLabel === 'Sending') {
    return {
      border: '#3b82f6',
      badgeBg: '#dbeafe',
      badgeText: '#1d4ed8',
      accentBg: '#eff6ff',
      icon: 'cloud-upload',
    };
  }
  if (alert.attempts > 0) {
    return {
      border: '#f97316',
      badgeBg: '#ffedd5',
      badgeText: '#c2410c',
      accentBg: '#fff7ed',
      icon: 'refresh',
    };
  }
  return {
    border: '#f59e0b',
    badgeBg: '#fef3c7',
    badgeText: '#92400e',
    accentBg: '#fffbeb',
    icon: 'time',
  };
}

function AlertCard({ item }: { readonly item: PanicAlert }) {
  const statusLabel = getAlertStatusLabel(item);
  const theme = getStatusTheme(item, statusLabel);
  const timeString = new Date(item.createdAt).toLocaleTimeString();

  const [enterOpacity] = useState(() => new Animated.Value(0));
  const [enterTranslateY] = useState(() => new Animated.Value(12));
  const [statusScale] = useState(() => new Animated.Value(1));
  const isFirstRender = useRef(true);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(enterOpacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(enterTranslateY, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();
  }, [enterOpacity, enterTranslateY]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    Animated.sequence([
      Animated.timing(statusScale, {
        toValue: 1.025,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(statusScale, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start();
  }, [statusLabel, item.attempts, statusScale]);

  return (
    <Animated.View
      style={[
        styles.card,
        {
          borderLeftColor: theme.border,
          backgroundColor: theme.accentBg,
          opacity: enterOpacity,
          transform: [{ translateY: enterTranslateY }, { scale: statusScale }],
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: theme.badgeBg }]}>
            <Ionicons name={theme.icon} size={13} color={theme.badgeText} />
            <Text style={[styles.badgeText, { color: theme.badgeText }]}>{statusLabel}</Text>
          </View>
          {item.attempts > 0 && statusLabel !== 'Delivered' ? (
            <View style={styles.retryBadge}>
              <Ionicons name="refresh" size={11} color="#c2410c" />
              <Text style={styles.retryBadgeText}>Retrying · #{item.attempts}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.time}>{timeString}</Text>
      </View>

      <View style={styles.metaRow}>
        <Ionicons name="person-outline" size={12} color="#475569" />
        <Text style={styles.meta}>
          {item.citizenId} · Key: {item.id.slice(0, 8)}…
        </Text>
      </View>
      <View style={styles.metaRow}>
        <Ionicons name="location-outline" size={12} color="#475569" />
        <Text style={styles.meta}>
          {item.location
            ? `GPS: ${item.location.lat.toFixed(4)}, ${item.location.lng.toFixed(4)}`
            : statusLabel === 'Delivered'
              ? 'GPS unavailable (delivered without location)'
              : 'GPS unavailable (queued without location)'}
        </Text>
      </View>
      {item.serverAlertId ? (
        <View style={styles.serverRow}>
          <Ionicons name="shield-checkmark" size={13} color="#15803d" />
          <Text style={styles.serverId}>Server alertId: {item.serverAlertId}</Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

/**
 * Renders persisted panic alerts with color-coded delivery/retry states and smooth transitions.
 */
export function AlertList({ alerts }: AlertListProps) {
  if (alerts.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>No panic alerts triggered yet.</Text>
        <Text style={styles.emptySubtext}>
          Tap the SOS button above if you need emergency assistance.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.listContent}
      data={alerts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <AlertCard item={item} />}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
    flex: 1,
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyBox: {
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: SYSTEM_FONT,
    color: '#475569',
    fontSize: 15,
    fontWeight: '600',
  },
  emptySubtext: {
    fontFamily: SYSTEM_FONT,
    color: '#64748b',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderLeftWidth: 5,
    marginBottom: 10,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: SYSTEM_FONT,
    fontSize: 12,
    fontWeight: '700',
  },
  retryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: '#ffedd5',
    borderWidth: 1,
    borderColor: '#fb923c',
  },
  retryBadgeText: {
    fontFamily: SYSTEM_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: '#c2410c',
    fontVariant: ['tabular-nums'],
  },
  time: {
    fontFamily: SYSTEM_FONT,
    fontSize: 12,
    color: '#64748b',
    fontVariant: ['tabular-nums'],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  meta: {
    fontFamily: SYSTEM_FONT,
    fontSize: 12,
    color: '#334155',
    fontVariant: ['tabular-nums'],
  },
  serverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  serverId: {
    fontFamily: SYSTEM_FONT,
    fontSize: 12,
    color: '#15803d',
    fontWeight: '700',
    flex: 1,
  },
});
