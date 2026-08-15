import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useEffect, useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductTourController } from '@/components/product-tour/ProductTourController';
import { TourTabBarButton } from '@/components/product-tour/TourTabBarButton';
import { TourTargetProvider, useTourTargets } from '@/components/product-tour/TourTargetContext';
import { TabBarBottomFade } from '@/components/TabBarBottomFade';
import { TAB_BAR_HEIGHT, SCREEN_HORIZONTAL_PADDING } from '@/lib/tab-bar';
import { useTranslation } from '@/lib/i18n/use-translation';
import { createTabPopToRootListener } from '@/lib/navigation';
import { useTheme } from '@/lib/use-theme';

function AddTabButton({
  children,
  onPress,
  onLongPress,
  accessibilityLabel,
  accessibilityState,
  style,
  testID,
}: BottomTabBarButtonProps) {
  const ref = useRef<View>(null);
  const { registerTarget, unregisterTarget } = useTourTargets();

  useEffect(() => {
    registerTarget('tab-add', ref);
    return () => unregisterTarget('tab-add');
  }, [registerTarget, unregisterTarget]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[style, styles.addTabSlot]}
    >
      <View ref={ref} collapsable={false}>
        {children}
      </View>
    </Pressable>
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const bottomOffset = Math.max(insets.bottom, 12);

  return (
    <TourTargetProvider>
    <View style={styles.tabsRoot}>
      <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
        tabBarActiveTintColor: colors.indigo,
        tabBarInactiveTintColor: colors.inkSecondary,
        tabBarStyle: {
          position: 'absolute',
          left: 0,
          right: 0,
          marginHorizontal: SCREEN_HORIZONTAL_PADDING,
          bottom: bottomOffset,
          height: TAB_BAR_HEIGHT,
          borderRadius: 28,
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          overflow: 'visible',
          elevation: 32,
          shadowColor: isDark ? '#000000' : colors.indigo,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.45 : 0.12,
          shadowRadius: 16,
          zIndex: 1000,
        },
        tabBarLabelStyle: styles.tabLabel,
        tabBarBackground: () => (
          <View style={[StyleSheet.absoluteFill, styles.tabBarClip]}>
            {Platform.OS === 'ios' ? (
              <BlurView
                intensity={isDark ? 48 : 72}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
            ) : null}
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: isDark ? 'rgba(26,35,64,0.97)' : 'rgba(255,255,255,0.96)',
                  borderWidth: 1,
                  borderColor: colors.borderGlass,
                },
              ]}
            />
          </View>
        ),
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: t.tabs.home,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="subscriptions"
        options={{
          title: t.tabs.subscriptions,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
          tabBarButton: (props) => (
            <TourTabBarButton tourTargetId="tab-subscriptions" {...props} />
          ),
        }}
        listeners={createTabPopToRootListener('/(tabs)/subscriptions')}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: t.tabs.add,
          tabBarLabel: () => null,
          tabBarAccessibilityLabel: t.tabs.add,
          tabBarItemStyle: styles.addTabItem,
          tabBarButton: (props) => <AddTabButton {...props} />,
          tabBarIcon: () => (
            <View
              style={[
                styles.addButton,
                {
                  backgroundColor: colors.indigo,
                  borderColor: isDark ? colors.borderGlass : colors.lavenderSoft,
                  shadowColor: colors.indigo,
                },
              ]}
            >
              <Ionicons name="add" size={30} color={colors.onPrimary} />
            </View>
          ),
        }}
        listeners={createTabPopToRootListener('/(tabs)/add')}
      />
      <Tabs.Screen
        name="savings"
        options={{
          title: t.tabs.savings,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="wallet-outline" size={size} color={color} />
          ),
          tabBarButton: (props) => (
            <TourTabBarButton tourTargetId="tab-savings" {...props} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t.tabs.settings,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
          tabBarButton: (props) => (
            <TourTabBarButton tourTargetId="tab-settings" {...props} />
          ),
        }}
      />
    </Tabs>
    <TabBarBottomFade />
    <ProductTourController />
  </View>
  </TourTargetProvider>
  );
}

const styles = StyleSheet.create({
  tabsRoot: { flex: 1 },
  tabBarClip: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 6,
  },
  addTabItem: {
    justifyContent: 'center',
    paddingTop: 0,
    marginTop: 0,
  },
  addTabSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    top: 0,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 0,
    borderWidth: 3,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 16,
    zIndex: 2,
  },
});
