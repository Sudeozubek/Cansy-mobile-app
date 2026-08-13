import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { apiRequest } from '@/lib/api-request';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) {
    return null;
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('renewals', {
      name: 'Yenileme hatırlatmaları',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const token = await Notifications.getExpoPushTokenAsync();
  return token.data;
}

export async function syncPushTokenWithApi(): Promise<void> {
  const { useAuthStore } = await import('@/store/auth-store');
  const accessToken = useAuthStore.getState().accessToken;
  if (!accessToken) return;

  const expoPushToken = await registerForPushNotifications();
  if (!expoPushToken) return;

  await apiRequest('/notifications/push-token', {
    method: 'POST',
    body: {
      expoPushToken,
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
    },
    accessToken,
  });
}

export function addNotificationResponseListener(
  onNavigate: (subscriptionId: string) => void,
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const subscriptionId = response.notification.request.content.data?.subscriptionId;
    if (typeof subscriptionId === 'string') {
      onNavigate(subscriptionId);
    }
  });
}
