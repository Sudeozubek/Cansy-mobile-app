import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { formatMoney } from '@/lib/format';
import { useConfirmImport, useImportJob } from '@/lib/hooks/use-import';
import { ApiClientError } from '@/lib/api-client';
import { t } from '@/lib/i18n';
import { colors, typography } from '@/lib/theme';
import { useBottomTabInset } from '@/lib/use-theme';

export default function ImportReviewScreen() {
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const { data, isLoading } = useImportJob(jobId ?? '');
  const confirmImport = useConfirmImport();
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const bottomInset = useBottomTabInset();

  const selectedIds = useMemo(() => {
    if (!data) return [];
    return data.candidates.filter((c) => selected[c.id] !== false).map((c) => c.id);
  }, [data, selected]);

  const toggle = (id: string) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleConfirm = () => {
    if (!jobId || selectedIds.length === 0) {
      Alert.alert('Cansy', t.import.selectAtLeastOne);
      return;
    }

    void confirmImport
      .mutateAsync({ jobId, candidateIds: selectedIds })
      .then((result) => {
        Alert.alert('Cansy', t.import.success.replace('{count}', String(result.createdCount)), [
          {
            text: t.common.continue,
            onPress: () => router.replace('/(tabs)/subscriptions'),
          },
        ]);
      })
      .catch((error) => {
        const message = error instanceof ApiClientError ? error.message : t.import.error;
        Alert.alert('Cansy', message);
      });
  };

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScreenHeader onBack={() => router.push('/(tabs)/add/import')} />
        <ScreenTitle subtitle={t.import.reviewSubtitle}>{t.import.reviewTitle}</ScreenTitle>

        {isLoading || !data ? (
          <ActivityIndicator color={colors.light.indigo} style={{ marginTop: 40 }} />
        ) : data.candidates.length === 0 ? (
          <View>
            <Text style={styles.empty}>{t.import.emptyCandidates}</Text>
            <SecondaryButton
              label={t.import.emptyManualAdd}
              onPress={() => router.push('/(tabs)/add/manual')}
              style={{ marginTop: 16 }}
            />
          </View>
        ) : (
          <>
            <GlassCard style={styles.banner}>
              <Text style={styles.bannerText}>{t.import.reviewHint}</Text>
            </GlassCard>

            <ScrollView contentContainerStyle={styles.list}>
              {data.candidates.map((candidate) => {
                const isOn = selected[candidate.id] ?? true;
                return (
                  <Pressable key={candidate.id} onPress={() => toggle(candidate.id)}>
                    <GlassCard style={[styles.card, isOn && styles.cardSelected]}>
                      <View style={styles.row}>
                        <Ionicons
                          name={isOn ? 'checkbox' : 'square-outline'}
                          size={22}
                          color={isOn ? colors.light.indigo : colors.light.inkTertiary}
                        />
                        <View style={styles.body}>
                          <Text style={styles.name}>
                            {candidate.providerName ?? candidate.merchant}
                          </Text>
                          <Text style={styles.meta}>
                            {candidate.amount
                              ? formatMoney(candidate.amount, candidate.currency ?? 'TRY')
                              : '—'}
                            {candidate.billingCycle ? ` · ${candidate.billingCycle}` : ''}
                          </Text>
                          {candidate.confidence !== null ? (
                            <Text style={styles.confidence}>
                              {t.import.confidence.replace(
                                '{pct}',
                                String(Math.round(candidate.confidence * 100)),
                              )}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    </GlassCard>
                  </Pressable>
                );
              })}
            </ScrollView>

            <PrimaryButton
              label={t.import.confirmSelected.replace('{count}', String(selectedIds.length || data.candidates.length))}
              onPress={handleConfirm}
              loading={confirmImport.isPending}
            />
          </>
        )}
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20 },
  banner: { marginBottom: 16 },
  bannerText: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    lineHeight: 18,
  },
  list: { paddingBottom: 16 },
  card: { marginBottom: 10 },
  cardSelected: { borderColor: colors.light.indigo },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  body: { flex: 1 },
  name: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  meta: {
    marginTop: 4,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
  },
  confidence: {
    marginTop: 4,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkTertiary,
  },
  empty: { color: colors.light.inkSecondary, marginTop: 24 },
});
