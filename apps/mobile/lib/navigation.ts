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
    pathname: '/subscription/[id]',
    params: { id, origin },
  });
}

/** After create/import: open detail for one subscription, otherwise the list. */
export function navigateAfterSubscriptionsCreated(
  subscriptions: ReadonlyArray<{ id: string }>,
): void {
  if (subscriptions.length === 1) {
    router.replace({
      pathname: '/subscription/[id]',
      params: { id: subscriptions[0]!.id, origin: 'subscriptions' },
    });
    return;
  }

  router.replace('/(tabs)/subscriptions');
}

export function normalizeNavigationOrigin(
  origin?: string | string[],
): SubscriptionDetailOrigin | undefined {
  const value = Array.isArray(origin) ? origin[0] : origin;
  if (
    value === 'home' ||
    value === 'renewals' ||
    value === 'score' ||
    value === 'notification' ||
    value === 'subscriptions'
  ) {
    return value;
  }
  return undefined;
}

export function leaveSubscriptionDetail(origin?: string | string[]): void {
  if (router.canGoBack()) {
    router.back();
    return;
  }

  const resolved = normalizeNavigationOrigin(origin);
  switch (resolved) {
    case 'home':
    case 'notification':
      router.replace('/(tabs)/home');
      return;
    case 'renewals':
      router.replace('/renewals');
      return;
    case 'score':
      router.replace('/score');
      return;
    default:
      router.replace('/(tabs)/subscriptions');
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
