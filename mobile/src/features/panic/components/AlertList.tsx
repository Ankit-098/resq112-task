import { Text, View } from 'react-native';
import type { PanicAlert } from '../domain/types';

export interface AlertListProps {
  readonly alerts: readonly PanicAlert[];
}

/** TODO: implement alert list showing citizen-trustworthy delivery states */
export function AlertList({ alerts }: AlertListProps) {
  return (
    <View>
      <Text>TODO: AlertList ({alerts.length})</Text>
    </View>
  );
}
