import Constants from 'expo-constants';

const DEFAULT_API_URL = 'http://localhost:3000';

function resolveDevApiHost(): string | null {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return null;

  const host = hostUri.split(':')[0];
  if (!host || host === 'localhost' || host === '127.0.0.1') {
    return null;
  }

  return host;
}

export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL;

  if (__DEV__) {
    const devHost = resolveDevApiHost();
    if (devHost && /localhost|127\.0\.0\.1/.test(configured)) {
      return configured.replace(/localhost|127\.0\.0\.1/g, devHost);
    }
  }

  return configured;
}

export const appVersion = Constants.expoConfig?.version ?? '0.1.0';

export function getPrivacyPolicyUrl(): string | null {
  const url = process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL?.trim();
  return url || null;
}

export function getSupportEmail(): string {
  return process.env.EXPO_PUBLIC_SUPPORT_EMAIL?.trim() || 'destek@cansy.app';
}
