import { Text, View } from 'react-native';

export interface OfflineSwitchProps {
  readonly value: boolean;
  readonly onValueChange: (offline: boolean) => void;
}

/** TODO: implement "Simulate offline" switch */
export function OfflineSwitch({ value }: OfflineSwitchProps) {
  return (
    <View>
      <Text>TODO: OfflineSwitch ({value ? 'offline' : 'online'})</Text>
    </View>
  );
}
