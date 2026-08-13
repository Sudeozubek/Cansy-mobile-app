import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { ScreenTitle } from '@/components/ui/Typography';
import { colors } from '@/lib/theme';
import { t } from '@/lib/i18n';

export default function SubscriptionsScreen() {
  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenTitle subtitle="Phase 2'de abonelik listesi gelecek.">{t.tabs.subscriptions}</ScreenTitle>
        <Text style={styles.placeholder}>Henüz abonelik yok.</Text>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
  placeholder: { color: colors.light.inkSecondary },
});
