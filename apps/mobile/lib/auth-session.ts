import * as SecureStore from 'expo-secure-store';
import type { AuthResponse, UserPublic } from '@cansy/shared-types';
import { authApi } from '@/lib/auth-api';
import { ApiClientError } from '@/lib/api-request';

export const ACCESS_TOKEN_KEY = 'cansy.accessToken';
export const REFRESH_TOKEN_KEY = 'cansy.refreshToken';
export const ONBOARDING_KEY = 'cansy.onboardingComplete';

export interface RestoredSession {
  user: UserPublic | null;
  tokens: AuthResponse['tokens'];
  /** API geçici erişilemez — token'lar korunur */
  offline?: boolean;
}

export async function persistAuthTokens(tokens: AuthResponse['tokens']): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken),
  ]);
}

export async function clearAuthTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}

export async function restoreAuthSession(
  accessToken: string | null,
  refreshToken: string | null,
): Promise<RestoredSession | null> {
  if (!accessToken && !refreshToken) {
    return null;
  }

  if (accessToken) {
    try {
      const user = await authApi.me(accessToken);
      return {
        user,
        tokens: {
          accessToken,
          refreshToken: refreshToken ?? '',
          expiresIn: 0,
        },
      };
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        if (refreshToken) {
          return refreshAuthSession(refreshToken);
        }
        return null;
      }

      // Ağ / sunucu hatası — oturumu silme
      if (accessToken && refreshToken) {
        return {
          user: null,
          tokens: { accessToken, refreshToken, expiresIn: 0 },
          offline: true,
        };
      }
      return null;
    }
  }

  if (refreshToken) {
    try {
      return await refreshAuthSession(refreshToken);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        return null;
      }
      return {
        user: null,
        tokens: { accessToken: accessToken ?? '', refreshToken, expiresIn: 0 },
        offline: true,
      };
    }
  }

  return null;
}

async function refreshAuthSession(refreshToken: string): Promise<RestoredSession> {
  const result = await authApi.refresh({ refreshToken });
  await persistAuthTokens(result.tokens);
  return { user: result.user, tokens: result.tokens };
}
