import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { SYSTEM_FONT } from '../../../shared/theme';

export interface OfflineSwitchProps {
  readonly value: boolean;
  readonly onValueChange: (offline: boolean) => void;
}

/**
 * On-screen switch allowing testers to simulate offline mode without disabling device radios.
 */
export function OfflineSwitch({ value, onValueChange }: OfflineSwitchProps) {
  return (
    <View style={[styles.row, value && styles.rowOffline]}>
      <Ionicons
        name={value ? 'cloud-offline-outline' : 'wifi-outline'}
        size={20}
        color={value ? '#d97706' : '#0284c7'}
        style={styles.icon}
      />
      <View style={styles.textCol}>
        <Text style={[styles.title, value && styles.titleOffline]}>Simulate offline</Text>
        <Text style={styles.subtitle}>
          {value ? 'Queue holds alerts locally until signal returns' : 'Network delivery active'}
        </Text>
      </View>
      <Switch
        accessibilityLabel="Simulate offline"
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#cbd5e1', true: '#fbbf24' }}
        thumbColor={value ? '#d97706' : '#f8fafc'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  rowOffline: {
    backgroundColor: '#fffbeb',
    borderColor: '#f59e0b',
  },
  icon: {
    marginRight: 10,
  },
  textCol: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontFamily: SYSTEM_FONT,
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  titleOffline: {
    color: '#92400e',
  },
  subtitle: {
    fontFamily: SYSTEM_FONT,
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
});
