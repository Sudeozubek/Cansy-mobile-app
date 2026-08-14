import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { useBottomTabInset } from '@/lib/use-theme';

export default function AddScreen() {
  const bottomInset = useBottomTabInset();

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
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
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20 },
  option: { marginBottom: 12 },
  optionTitle: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  optionHint: {
    marginTop: 6,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
  },
});
