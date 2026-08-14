import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT } from '@/lib/tab-bar';
import { t } from '@/lib/i18n';
import { createTabPopToRootListener } from '@/lib/navigation';
import { useTheme } from '@/lib/use-theme';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { colors, scheme, isDark } = useTheme();
  const bottomOffset = Math.max(insets.bottom, 12);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.indigo,
        tabBarInactiveTintColor: colors.inkSecondary,
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: bottomOffset,
          height: TAB_BAR_HEIGHT,
          borderRadius: 28,
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          overflow: 'visible',
          elevation: 24,
          shadowColor: isDark ? '#000000' : colors.indigo,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.45 : 0.12,
          shadowRadius: 24,
          zIndex: 100,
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
                  backgroundColor: isDark ? 'rgba(26,35,64,0.94)' : 'rgba(255,255,255,0.92)',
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
        }}
        listeners={createTabPopToRootListener('/(tabs)/subscriptions')}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: t.tabs.add,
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
              <Ionicons name="add" size={24} color="#FFFFFF" />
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
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t.tabs.settings,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarClip: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 6,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
    borderWidth: 3,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
