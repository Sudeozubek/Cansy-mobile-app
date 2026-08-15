import type { UserPublic } from '@cansy/shared-types';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { authApi } from '@/lib/auth-api';
import { replayPendingAnalytics } from '@/lib/analytics';
import { trackLoginCompleted, trackRegisterCompleted } from '@/lib/analytics-events';
import { ApiClientError } from '@/lib/api-request';
import {
  ACCESS_TOKEN_KEY,
  clearAuthTokens,
  ONBOARDING_KEY,
  persistAuthTokens,
  REFRESH_TOKEN_KEY,
  restoreAuthSession,
} from '@/lib/auth-session';
import { useProductTourStore } from '@/store/product-tour-store';

interface AuthState {
  user: UserPublic | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  hasCompletedOnboarding: boolean;
  hydrate: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isHydrated: false,
  hasCompletedOnboarding: false,

  hydrate: async () => {
    // Zaten oturum açıksa sadece token'ları doğrula (arka plan dönüşü)
    const alreadyHydrated = get().isHydrated;
    if (alreadyHydrated && get().accessToken) {
      try {
        const user = await authApi.me(get().accessToken!);
        set({ user });
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 401) {
          await get().refreshSession();
        }
      }
      return;
    }

    try {
      const [accessToken, refreshToken, onboarding] = await Promise.all([
        SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.getItemAsync(ONBOARDING_KEY),
      ]);

      set({
        hasCompletedOnboarding: onboarding === 'true',
      });

      if (!accessToken && !refreshToken) {
        return;
      }

      const session = await restoreAuthSession(accessToken, refreshToken);

      if (session) {
        set({
          user: session.user,
          accessToken: session.tokens.accessToken,
          refreshToken: session.tokens.refreshToken,
        });
        void useProductTourStore.getState().reconcileForUser(session.user!.id);
        return;
      }

      // Refresh de başarısız — gerçekten oturum bitmiş
      if (accessToken || refreshToken) {
        await clearAuthTokens();
        set({ user: null, accessToken: null, refreshToken: null });
      }
    } finally {
      set({ isHydrated: true });
    }
  },

  refreshSession: async () => {
    const { refreshToken } = get();
    if (!refreshToken) return false;

    try {
      const result = await authApi.refresh({ refreshToken });
      await persistAuthTokens(result.tokens);
      set({
        user: result.user,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      });
      void useProductTourStore.getState().reconcileForUser(result.user.id);
      return true;
    } catch (error) {
      // Sadece geçersiz refresh token'da çıkış yap
      if (error instanceof ApiClientError && error.status === 401) {
        await clearAuthTokens();
        set({ user: null, accessToken: null, refreshToken: null });
      }
      return false;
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
    await persistAuthTokens(result.tokens);
    set({
      user: result.user,
      accessToken: result.tokens.accessToken,
      refreshToken: result.tokens.refreshToken,
    });
    void useProductTourStore.getState().reconcileForUser(result.user.id);
    trackLoginCompleted();
    await replayPendingAnalytics();
    void import('@/lib/push-notifications').then(({ syncPushTokenWithApi }) =>
      syncPushTokenWithApi(),
    );
  },

  register: async (email, password, firstName, lastName) => {
    const result = await authApi.register({ email, password, firstName, lastName });
    await persistAuthTokens(result.tokens);
    set({
      user: result.user,
      accessToken: result.tokens.accessToken,
      refreshToken: result.tokens.refreshToken,
    });
    await useProductTourStore.getState().markEligibleForNewUser();
    trackRegisterCompleted();
    await replayPendingAnalytics();
    void import('@/lib/push-notifications').then(({ syncPushTokenWithApi }) =>
      syncPushTokenWithApi(),
    );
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
    await clearAuthTokens();
    set({ user: null, accessToken: null, refreshToken: null });
  },
}));

export function useIsAuthenticated(): boolean {
  return useAuthStore((s) => Boolean(s.accessToken && s.refreshToken));
}
