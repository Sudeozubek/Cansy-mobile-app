import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, router } from 'expo-router';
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
import { ThemeProvider } from '@/lib/theme-context';
import { bindAnalyticsAppState } from '@/lib/analytics';
import { AnalyticsNavigationListener } from '@/components/AnalyticsNavigationListener';
import { NativeAppearanceSync } from '@/components/NativeAppearanceSync';
import { useAuthStore } from '@/store/auth-store';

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

export default function RootLayout() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const colorScheme = useAppColorScheme();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!isHydrated) return;
    void SplashScreen.hideAsync();
    if (useAuthStore.getState().accessToken) {
      void syncPushTokenWithApi();
    }
  }, [isHydrated]);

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
      }
    });
    return () => subscription.remove();
  }, [hydrate]);

  useEffect(() => {
    return bindAnalyticsAppState();
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <NativeAppearanceSync />
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
            <AnalyticsNavigationListener />
            <Stack screenOptions={{ headerShown: false, animation: 'none' }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="subscription/[id]"
                options={{ animation: 'slide_from_right' }}
              />
              <Stack.Screen name="renewals" options={{ animation: 'none' }} />
              <Stack.Screen name="score" options={{ animation: 'none' }} />
              <Stack.Screen name="auth" options={{ animation: 'fade' }} />
              <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
            </Stack>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
