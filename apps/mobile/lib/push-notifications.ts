import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { apiRequest } from '@/lib/api-request';
import {
  trackPushPermissionResult,
  type PushPermissionContext,
  type PushPermissionStatus,
} from '@/lib/analytics-events';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function mapPermissionStatus(status: Notifications.PermissionStatus): PushPermissionStatus {
  if (status === 'granted') {
    return 'granted';
  }
  if (status === 'denied') {
    return 'denied';
  }
  return 'undetermined';
}

export async function registerForPushNotifications(
  context: PushPermissionContext = 'app_launch',
): Promise<string | null> {
  if (!Device.isDevice) {
    trackPushPermissionResult({ status: 'unavailable', context, requested: false });
    return null;
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  let requested = false;

  if (existing !== 'granted') {
    requested = true;
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  trackPushPermissionResult({
    status: mapPermissionStatus(finalStatus),
    context,
    requested,
  });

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

export async function syncPushTokenWithApi(
  context: PushPermissionContext = 'app_launch',
): Promise<void> {
  const { useAuthStore } = await import('@/store/auth-store');
  const accessToken = useAuthStore.getState().accessToken;
  if (!accessToken) return;

  const expoPushToken = await registerForPushNotifications(context);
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
