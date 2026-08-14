import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import type { ConfirmImportSelection } from '@cansy/validation';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import {
  ImportReviewCandidateCard,
  type ImportCandidateEdits,
} from '@/components/ImportReviewCandidateCard';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { useConfirmImport, useImportJob } from '@/lib/hooks/use-import';
import { ApiClientError } from '@/lib/api-client';
import {
  trackImportCompleted,
  trackImportFailedFromError,
  trackImportReviewOpened,
  type ImportSource,
} from '@/lib/analytics-events';
import { showAppAlert } from '@/lib/app-alert';
import { navigateAfterSubscriptionsCreated } from '@/lib/navigation';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useBottomTabInset, useTheme, useThemedStyles } from '@/lib/use-theme';

function buildDefaultEdits(
  candidate: NonNullable<ReturnType<typeof useImportJob>['data']>['candidates'][number],
): ImportCandidateEdits {
  return {
    amount: candidate.amount !== null ? String(candidate.amount) : '',
    billingCycle: candidate.billingCycle ?? 'monthly',
    nextRenewalDate: candidate.nextRenewalDate ?? '',
  };
}

export default function ImportReviewScreen() {
  const { t } = useTranslation();
  const { jobId, source: sourceParam } = useLocalSearchParams<{
    jobId: string;
    source?: string | string[];
  }>();
  const rawSource = Array.isArray(sourceParam) ? sourceParam[0] : sourceParam;
  const importSource: ImportSource = rawSource === 'image' ? 'image' : 'pdf';
  const reviewTracked = useRef(false);
  const { data, isLoading } = useImportJob(jobId ?? '');
  const confirmImport = useConfirmImport();
  const bottomInset = useBottomTabInset();
  const { colors: palette } = useTheme();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1, padding: 20 },
    aiBanner: { marginBottom: 12 },
    aiTitle: {
      fontSize: typography.caption.fontSize,
      fontWeight: '600',
      color: c.indigo,
      marginBottom: 4,
    },
    bannerText: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      lineHeight: 18,
    },
    hintCard: { marginBottom: 16 },
    list: { paddingBottom: 16 },
    empty: { color: c.inkSecondary, marginTop: 24 },
    footer: { paddingTop: 8 },
  }));

  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [edits, setEdits] = useState<Record<string, ImportCandidateEdits>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!jobId || !data || reviewTracked.current) return;
    reviewTracked.current = true;
    trackImportReviewOpened({
      jobId,
      source: importSource,
      candidateCount: data.candidates.length,
    });
  }, [jobId, data, importSource]);

  useEffect(() => {
    if (!data) return;
    setEdits((prev) => {
      const next = { ...prev };
      for (const candidate of data.candidates) {
        if (!next[candidate.id]) {
          next[candidate.id] = buildDefaultEdits(candidate);
        }
      }
      return next;
    });
  }, [data]);

  const selectedCandidates = useMemo(() => {
    if (!data) return [];
    return data.candidates.filter((candidate) => selected[candidate.id] !== false);
  }, [data, selected]);

  const toggle = (id: string) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updateEdits = (id: string, patch: Partial<ImportCandidateEdits>) => {
    setEdits((prev) => ({
      ...prev,
      [id]: { ...prev[id]!, ...patch },
    }));
  };

  const buildSelections = (): ConfirmImportSelection[] | null => {
    const selections: ConfirmImportSelection[] = [];

    for (const candidate of selectedCandidates) {
      const edit = edits[candidate.id];
      if (!edit) continue;

      const parsedAmount = Number(edit.amount.replace(',', '.'));
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        showAppAlert(t.import.invalidAmount);
        return null;
      }
      if (edit.nextRenewalDate && !/^\d{4}-\d{2}-\d{2}$/.test(edit.nextRenewalDate)) {
        showAppAlert(t.import.invalidDate);
        return null;
      }

      selections.push({
        candidateId: candidate.id,
        amount: parsedAmount,
        currency: candidate.currency ?? 'TRY',
        billingCycle: edit.billingCycle,
        ...(edit.nextRenewalDate ? { nextRenewalDate: edit.nextRenewalDate } : {}),
      });
    }

    return selections;
  };

  const handleConfirm = () => {
    if (!jobId || selectedCandidates.length === 0) {
      showAppAlert(t.import.selectAtLeastOne);
      return;
    }

    const selections = buildSelections();
    if (!selections) return;

    void confirmImport
      .mutateAsync({ jobId, selections })
      .then((result) => {
        trackImportCompleted({
          jobId,
          createdCount: result.createdCount,
          selectedCount: selections.length,
        });
        navigateAfterSubscriptionsCreated(result.subscriptions);
      })
      .catch((error) => {
        trackImportFailedFromError({ stage: 'confirm', jobId, source: importSource }, error);
        const message = error instanceof ApiClientError ? error.message : t.import.error;
        showAppAlert(message);
      });
  };

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScreenHeader onBack={() => router.push('/(tabs)/add/import')} />
        <ScreenTitle subtitle={t.import.reviewSubtitle}>{t.import.reviewTitle}</ScreenTitle>

        {isLoading || !data ? (
          <ActivityIndicator color={palette.indigo} style={{ marginTop: 40 }} />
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
            <GlassCard style={styles.aiBanner} contentPadding={14}>
              <Text style={styles.aiTitle}>{t.import.aiBannerTitle}</Text>
              <Text style={styles.bannerText}>{t.import.aiBannerBody}</Text>
            </GlassCard>

            <GlassCard style={styles.hintCard}>
              <Text style={styles.bannerText}>{t.import.reviewHint}</Text>
            </GlassCard>

            <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
              {data.candidates.map((candidate) => (
                <ImportReviewCandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  selected={selected[candidate.id] !== false}
                  edits={edits[candidate.id] ?? buildDefaultEdits(candidate)}
                  expanded={expanded[candidate.id] ?? false}
                  onToggle={() => toggle(candidate.id)}
                  onToggleExpand={() => toggleExpand(candidate.id)}
                  onEditChange={(patch) => updateEdits(candidate.id, patch)}
                />
              ))}
            </ScrollView>

            <View style={styles.footer}>
              <PrimaryButton
                label={t.import.confirmSelected.replace(
                  '{count}',
                  String(selectedCandidates.length),
                )}
                onPress={handleConfirm}
                loading={confirmImport.isPending}
              />
            </View>
          </>
        )}
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
