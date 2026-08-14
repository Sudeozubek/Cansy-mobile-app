import { router } from 'expo-router';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { EventArg, ParamListBase } from '@react-navigation/native';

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

type TabHref = '/(tabs)/subscriptions' | '/(tabs)/add';

/** When the tab is already active, return to its root screen (e.g. list, not detail). */
export function createTabPopToRootListener(rootHref: TabHref) {
  return ({
    navigation,
  }: {
    navigation: BottomTabNavigationProp<ParamListBase>;
  }) => ({
    tabPress: (e: EventArg<'tabPress', true>) => {
      if (!navigation.isFocused()) {
        return;
      }
      e.preventDefault();
      router.navigate(rootHref);
    },
  });
}
