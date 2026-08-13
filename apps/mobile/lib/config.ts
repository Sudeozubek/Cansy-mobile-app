import Constants from 'expo-constants';

const DEFAULT_API_URL = 'http://localhost:3000';

export function getApiBaseUrl(): string {
  return process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL;
}

export const appVersion = Constants.expoConfig?.version ?? '0.1.0';
