import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  addNotificationResponseListener,
  syncPushTokenWithApi,
} from '@/lib/push-notifications';
import { openSubscriptionDetail } from '@/lib/navigation';
import { useAppColorScheme } from '@/lib/use-app-color-scheme';
import { ThemeProvider, useTheme } from '@/lib/theme-context';
import { bindAnalyticsAppState } from '@/lib/analytics';
import { consumeExternalBrowserSession, peekExternalBrowserSession } from '@/lib/external-browser-session';
import { recoverAppSurfaceAfterExternalBrowser } from '@/lib/recover-app-surface';
import { AnalyticsNavigationListener } from '@/components/AnalyticsNavigationListener';
import { NativeAppearanceSync } from '@/components/NativeAppearanceSync';
import { useAuthStore } from '@/store/auth-store';
import { useLocaleStore } from '@/store/locale-store';
import { useProductTourStore } from '@/store/product-tour-store';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Expo Go resume — ignore if already prevented
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function RootStack() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'none',
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="subscription/[id]"
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen name="renewals" options={{ animation: 'none' }} />
      <Stack.Screen name="notifications" options={{ animation: 'none' }} />
      <Stack.Screen name="score" options={{ animation: 'none' }} />
      <Stack.Screen name="auth" options={{ animation: 'fade' }} />
      <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
    </Stack>
  );
}

function ThemedAppShell({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();

  return (
    <GestureHandlerRootView style={[styles.root, { backgroundColor: colors.bg }]}>
      {children}
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const hydrateLocale = useLocaleStore((s) => s.hydrate);
  const hydrateTour = useProductTourStore((s) => s.hydrate);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isLocaleHydrated = useLocaleStore((s) => s.isHydrated);
  const isTourHydrated = useProductTourStore((s) => s.isHydrated);
  const colorScheme = useAppColorScheme();

  useEffect(() => {
    void Promise.all([hydrate(), hydrateLocale(), hydrateTour()]);
  }, [hydrate, hydrateLocale, hydrateTour]);

  useEffect(() => {
    if (!isHydrated || !isLocaleHydrated || !isTourHydrated) return;
    void SplashScreen.hideAsync();
    if (useAuthStore.getState().accessToken) {
      void syncPushTokenWithApi();
    }
  }, [isHydrated, isLocaleHydrated, isTourHydrated]);

  useEffect(() => {
    const subscription = addNotificationResponseListener((subscriptionId) => {
      openSubscriptionDetail(subscriptionId, 'notification');
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void hydrate();
        if (peekExternalBrowserSession()) {
          void recoverAppSurfaceAfterExternalBrowser();
        }
      }
    });
    return () => subscription.remove();
  }, [hydrate]);

  useEffect(() => {
    return bindAnalyticsAppState();
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ThemedAppShell>
            <NativeAppearanceSync />
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
            <AnalyticsNavigationListener />
            <RootStack />
          </ThemedAppShell>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
