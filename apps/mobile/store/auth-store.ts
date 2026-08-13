import type { UserPublic } from '@cansy/shared-types';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { authApi } from '@/lib/api-client';

const ACCESS_TOKEN_KEY = 'cansy.accessToken';
const REFRESH_TOKEN_KEY = 'cansy.refreshToken';
const ONBOARDING_KEY = 'cansy.onboardingComplete';

interface AuthState {
  user: UserPublic | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  hasCompletedOnboarding: boolean;
  hydrate: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName?: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isHydrated: false,
  hasCompletedOnboarding: false,

  hydrate: async () => {
    try {
      const [accessToken, refreshToken, onboarding] = await Promise.all([
        SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.getItemAsync(ONBOARDING_KEY),
      ]);

      set({
        accessToken,
        refreshToken,
        hasCompletedOnboarding: onboarding === 'true',
      });

      if (accessToken) {
        try {
          const user = await authApi.me(accessToken);
          set({ user });
        } catch {
          set({ user: null, accessToken: null, refreshToken: null });
          await Promise.all([
            SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
            SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
          ]);
        }
      }
    } finally {
      set({ isHydrated: true });
    }
  },

  completeOnboarding: async () => {
    await SecureStore.setItemAsync(ONBOARDING_KEY, 'true');
    set({ hasCompletedOnboarding: true });
  },

  resetOnboarding: async () => {
    await SecureStore.deleteItemAsync(ONBOARDING_KEY);
    set({ hasCompletedOnboarding: false });
  },

  login: async (email, password) => {
    const result = await authApi.login({ email, password });
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, result.tokens.accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, result.tokens.refreshToken),
    ]);
    set({
      user: result.user,
      accessToken: result.tokens.accessToken,
      refreshToken: result.tokens.refreshToken,
    });
  },

  register: async (email, password, displayName) => {
    const result = await authApi.register({ email, password, displayName });
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, result.tokens.accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, result.tokens.refreshToken),
    ]);
    set({
      user: result.user,
      accessToken: result.tokens.accessToken,
      refreshToken: result.tokens.refreshToken,
    });
  },

  logout: async () => {
    const { accessToken, refreshToken } = get();
    if (accessToken && refreshToken) {
      try {
        await authApi.logout(accessToken, refreshToken);
      } catch {
        // ignore network errors on logout
      }
    }
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
    set({ user: null, accessToken: null, refreshToken: null });
  },
}));

export function useIsAuthenticated(): boolean {
  return useAuthStore((s) => Boolean(s.accessToken && s.user));
}
