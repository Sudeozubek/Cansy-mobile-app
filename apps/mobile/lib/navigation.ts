import { router } from 'expo-router';

export type SubscriptionDetailOrigin =
  | 'subscriptions'
  | 'home'
  | 'renewals'
  | 'score'
  | 'notification';

export function openSubscriptionDetail(
  id: string,
  origin: SubscriptionDetailOrigin = 'subscriptions',
): void {
  router.push({
    pathname: '/(tabs)/subscriptions/[id]',
    params: { id, origin },
  });
}

export function leaveSubscriptionDetail(origin?: string): void {
  switch (origin) {
    case 'home':
      router.navigate('/(tabs)/home');
      return;
    case 'renewals':
      router.navigate('/renewals');
      return;
    case 'score':
      router.navigate('/score');
      return;
    case 'notification':
      router.navigate('/(tabs)/home');
      return;
    default:
      router.navigate('/(tabs)/subscriptions');
  }
}
