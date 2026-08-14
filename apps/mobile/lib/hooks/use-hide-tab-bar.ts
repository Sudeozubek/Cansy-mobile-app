import { useEffect } from 'react';
import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { useNavigation } from 'expo-router';

function findTabNavigator(
  navigation: NavigationProp<ParamListBase>,
): NavigationProp<ParamListBase> | null {
  let parent = navigation.getParent();
  while (parent) {
    const state = parent.getState();
    if (state.type === 'tab') {
      return parent;
    }
    parent = parent.getParent();
  }
  return null;
}

/** Hide the floating tab bar while a bottom sheet / modal overlay is open. */
export function useHideTabBar(hidden: boolean): void {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  useEffect(() => {
    const tabs = findTabNavigator(navigation);
    if (!tabs) {
      return;
    }

    tabs.setOptions({
      tabBarStyle: hidden
        ? {
            display: 'none',
            height: 0,
            opacity: 0,
          }
        : undefined,
    });

    return () => {
      tabs.setOptions({ tabBarStyle: undefined });
    };
  }, [hidden, navigation]);
}
