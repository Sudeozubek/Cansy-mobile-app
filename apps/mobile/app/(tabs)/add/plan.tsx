import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { PlanPublic } from '@cansy/shared-types';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { ProviderLogo } from '@/components/ProviderLogo';
import { PrimaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { TextField } from '@/components/ui/TextField';
import { ScreenTitle } from '@/components/ui/Typography';
import { ApiClientError } from '@/lib/api-client';
import { trackSubscriptionCreated, trackSubscriptionCreateFailedFromError } from '@/lib/analytics-events';
import { showAppAlert } from '@/lib/app-alert';
import { addBillingCycle, isValidIsoDate, parseIsoDate, toIsoDate } from '@/lib/dates';
import { formatMoney } from '@/lib/format';
import { useProvider } from '@/lib/hooks/use-providers';
import { useCreateSubscription } from '@/lib/hooks/use-subscriptions';
import { navigateAfterSubscriptionsCreated } from '@/lib/navigation';
import { typography } from '@/lib/theme';
import { getT } from '@/lib/i18n';
import { useTranslation } from '@/lib/i18n/use-translation';
import { useBottomTabInset, useTheme, useThemedStyles } from '@/lib/use-theme';

export default function PlanPickerScreen() {
  const { t } = useTranslation();
  const { providerId } = useLocalSearchParams<{ providerId: string }>();
  const { data: provider, isLoading } = useProvider(providerId ?? '');
  const createSubscription = useCreateSubscription();
  const bottomInset = useBottomTabInset();
  const { colors: palette } = useTheme();
  const styles = useThemedStyles((c) => ({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    safe: { flex: 1, paddingHorizontal: 20 },
    flex: { flex: 1 },
    scroll: { paddingBottom: 32 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
    headerText: { flex: 1 },
    datesCard: { marginTop: 8, marginBottom: 20 },
    datesHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    datesTitle: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    datesHint: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      lineHeight: 20,
      marginBottom: 12,
    },
    save: { width: '100%' },
  }));
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState(() => toIsoDate(new Date()));
  const [renewalDate, setRenewalDate] = useState(() =>
    toIsoDate(addBillingCycle(new Date(), 'monthly')),
  );
  const scrollRef = useRef<ScrollView>(null);
  const datesOffsetY = useRef(0);

  const selectedPlan = provider?.plans.find((plan) => plan.id === selectedPlanId) ?? null;

  const handleSelectPlan = (plan: PlanPublic) => {
    setSelectedPlanId(plan.id);
    if (isValidIsoDate(startDate)) {
      setRenewalDate(toIsoDate(addBillingCycle(parseIsoDate(startDate), plan.billingCycle)));
    }
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: Math.max(datesOffsetY.current - 12, 0), animated: true });
    });
  };

  const handleStartDateChange = (value: string) => {
    setStartDate(value);
    if (selectedPlan && isValidIsoDate(value)) {
      setRenewalDate(toIsoDate(addBillingCycle(parseIsoDate(value), selectedPlan.billingCycle)));
    }
  };

  const handleSave = async () => {
    if (!provider || !selectedPlan) return;

    if (!isValidIsoDate(startDate) || !isValidIsoDate(renewalDate)) {
      showAppAlert(t.add.datesInvalid);
      return;
    }

    try {
      const created = await createSubscription.mutateAsync({
        providerId: provider.id,
        planId: selectedPlan.id,
        amount: selectedPlan.defaultAmount,
        currency: selectedPlan.defaultCurrency,
        billingCycle: selectedPlan.billingCycle,
        startDate,
        nextRenewalDate: renewalDate,
      });
      trackSubscriptionCreated({ source: 'catalog', providerName: provider.name });
      navigateAfterSubscriptionsCreated([{ id: created.id }]);
    } catch (error) {
      trackSubscriptionCreateFailedFromError({ source: 'catalog' }, error);
      const message =
        error instanceof ApiClientError ? error.message : t.errors.saveFailed;
      showAppAlert(message);
    }
  };

  if (isLoading || !provider) {
    return (
      <AtmosphereBackground style={styles.center}>
        <ActivityIndicator color={palette.indigo} />
      </AtmosphereBackground>
    );
  }

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScreenHeader />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
          >
            <View style={styles.header}>
              <ProviderLogo
                name={provider.name}
                slug={provider.slug}
                logoUrl={provider.logoUrl}
                size={52}
              />
              <View style={styles.headerText}>
                <ScreenTitle subtitle={t.add.pickPlan}>{provider.name}</ScreenTitle>
              </View>
            </View>

            {provider.plans.map((plan) => (
              <PlanRow
                key={plan.id}
                plan={plan}
                selected={plan.id === selectedPlanId}
                onPress={() => handleSelectPlan(plan)}
              />
            ))}

            <View
              onLayout={(event) => {
                datesOffsetY.current = event.nativeEvent.layout.y;
              }}
            >
              <GlassCard style={styles.datesCard}>
                <View style={styles.datesHeader}>
                  <Ionicons name="create-outline" size={18} color={palette.indigo} />
                  <Text style={styles.datesTitle}>{t.add.datesSectionTitle}</Text>
                </View>
                <Text style={styles.datesHint}>{t.add.datesHint}</Text>

                <TextField
                  label={t.add.startDateLabel}
                  value={startDate}
                  onChangeText={handleStartDateChange}
                  placeholder={t.add.startDateExample}
                  autoCapitalize="none"
                />
                <TextField
                  label={t.add.renewalLabel}
                  value={renewalDate}
                  onChangeText={setRenewalDate}
                  placeholder={t.add.renewalDateExample}
                  autoCapitalize="none"
                />
              </GlassCard>
            </View>

            <PrimaryButton
              label={createSubscription.isPending ? t.add.saving : t.add.save}
              onPress={() => void handleSave()}
              disabled={!selectedPlan || createSubscription.isPending}
              loading={createSubscription.isPending}
              style={styles.save}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

function PlanRow({
  plan,
  selected,
  onPress,
}: {
  plan: PlanPublic;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors: palette } = useTheme();
  const styles = useThemedStyles((c) => ({
    planCard: { marginBottom: 10 },
    planRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    planMeta: { flex: 1 },
    planName: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    planPrice: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
  }));

  return (
    <Pressable onPress={onPress}>
      <GlassCard
        style={[
          styles.planCard,
          selected ? { borderColor: palette.indigo, borderWidth: 2 } : null,
        ]}
      >
        <View style={styles.planRow}>
          <View style={styles.planMeta}>
            <Text style={styles.planName}>{plan.name}</Text>
            <Text style={styles.planPrice}>
              {formatMoney(plan.defaultAmount, plan.defaultCurrency)} /{' '}
              {billingCycleLabel(plan.billingCycle)}
            </Text>
          </View>
          <Ionicons
            name="create-outline"
            size={18}
            color={selected ? palette.indigo : palette.inkTertiary}
          />
        </View>
      </GlassCard>
    </Pressable>
  );
}

function billingCycleLabel(cycle: PlanPublic['billingCycle']): string {
  return getT().add.cycles[cycle];
}
