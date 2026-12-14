import { Platform } from 'react-native';

export const SYSTEM_FONT = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'system-ui, -apple-system, sans-serif',
});
