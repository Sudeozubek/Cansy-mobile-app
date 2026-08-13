import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import type { PlanPublic } from '@cansy/shared-types';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { PrimaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { ApiClientError } from '@/lib/api-client';
import { addBillingCycle, toIsoDate } from '@/lib/dates';
import { formatMoney } from '@/lib/format';
import { useProvider } from '@/lib/hooks/use-providers';
import { useCreateSubscription } from '@/lib/hooks/use-subscriptions';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';

export default function PlanPickerScreen() {
  const { providerId } = useLocalSearchParams<{ providerId: string }>();
  const { data: provider, isLoading } = useProvider(providerId ?? '');
  const createSubscription = useCreateSubscription();
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const selectedPlan = provider?.plans.find((plan) => plan.id === selectedPlanId) ?? null;

  const handleSave = async () => {
    if (!provider || !selectedPlan) return;

    const today = new Date();
    const nextRenewal = addBillingCycle(today, selectedPlan.billingCycle);

    try {
      await createSubscription.mutateAsync({
        providerId: provider.id,
        planId: selectedPlan.id,
        amount: selectedPlan.defaultAmount,
        currency: selectedPlan.defaultCurrency,
        billingCycle: selectedPlan.billingCycle,
        startDate: toIsoDate(today),
        nextRenewalDate: toIsoDate(nextRenewal),
      });
      router.replace('/(tabs)/subscriptions');
    } catch (error) {
      const message =
        error instanceof ApiClientError ? error.message : 'Kaydedilemedi. Tekrar dene.';
      Alert.alert('Cansy', message);
    }
  };

  if (isLoading || !provider) {
    return (
      <AtmosphereBackground style={styles.center}>
        <ActivityIndicator color={colors.light.indigo} />
      </AtmosphereBackground>
    );
  }

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader />
        <ScreenTitle subtitle={provider.name}>{t.add.pickPlan}</ScreenTitle>

        <FlatList
          data={provider.plans}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <PlanRow
              plan={item}
              selected={item.id === selectedPlanId}
              onPress={() => setSelectedPlanId(item.id)}
            />
          )}
        />

        <PrimaryButton
          label={createSubscription.isPending ? t.add.saving : t.add.save}
          onPress={() => void handleSave()}
          disabled={!selectedPlan || createSubscription.isPending}
          loading={createSubscription.isPending}
          style={styles.save}
        />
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
  return (
    <Pressable onPress={onPress}>
      <GlassCard
        style={[
          styles.planCard,
          selected ? { borderColor: colors.light.indigo, borderWidth: 2 } : null,
        ]}
      >
        <Text style={styles.planName}>{plan.name}</Text>
        <Text style={styles.planPrice}>
          {formatMoney(plan.defaultAmount, plan.defaultCurrency)} / {plan.billingCycle}
        </Text>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
  list: { paddingBottom: 24 },
  planCard: { marginBottom: 10 },
  planName: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  planPrice: {
    marginTop: 4,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
  },
  save: { marginTop: 'auto' },
});
