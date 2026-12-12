import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { AlertList } from './src/features/panic/components/AlertList';
import { OfflineSwitch } from './src/features/panic/components/OfflineSwitch';
import { PanicButton } from './src/features/panic/components/PanicButton';
import { useAlertQueue } from './src/features/panic/hooks/useAlertQueue';

export default function App() {
  const { alerts, triggerPanic } = useAlertQueue();

  return (
    <View style={styles.container}>
      <OfflineSwitch value={false} onValueChange={() => {}} />
      <PanicButton
        onPress={() => {
          void triggerPanic();
        }}
      />
      <AlertList alerts={alerts} />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
});
