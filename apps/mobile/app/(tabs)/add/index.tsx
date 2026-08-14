import { Pressable, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { typography } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n/use-translation';
import { useBottomTabInset, useThemedStyles } from '@/lib/use-theme';

export default function AddScreen() {
  const { t } = useTranslation();
  const bottomInset = useBottomTabInset();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1 },
    scroll: { padding: 20, flexGrow: 1 },
    option: { marginBottom: 12 },
    optionTitle: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    optionHint: {
      marginTop: 6,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
  }));

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenTitle>{t.add.title}</ScreenTitle>

        <Pressable onPress={() => router.push('/(tabs)/add/provider')}>
          <GlassCard style={styles.option}>
            <Text style={styles.optionTitle}>{t.add.catalog}</Text>
            <Text style={styles.optionHint}>{t.add.catalogHint}</Text>
          </GlassCard>
        </Pressable>

        <Pressable onPress={() => router.push('/(tabs)/add/manual')}>
          <GlassCard style={styles.option}>
            <Text style={styles.optionTitle}>{t.add.manual}</Text>
            <Text style={styles.optionHint}>{t.add.manualHint}</Text>
          </GlassCard>
        </Pressable>

        <Pressable onPress={() => router.push('/(tabs)/add/import')}>
          <GlassCard style={styles.option}>
            <Text style={styles.optionTitle}>{t.add.import}</Text>
            <Text style={styles.optionHint}>{t.add.importHint}</Text>
          </GlassCard>
        </Pressable>
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
