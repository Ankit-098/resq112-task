import { Platform } from 'react-native';

export interface MobileConfig {
  readonly apiUrl: string;
}

const defaultApiUrl =
  Platform.OS === 'android' ? 'http://192.168.29.103:4000' : 'http://localhost:4000';

export const config: MobileConfig = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? defaultApiUrl,
};
