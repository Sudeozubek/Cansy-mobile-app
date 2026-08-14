import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BillingCycle } from '@cansy/shared-types';
import { BILLING_CYCLES } from '@cansy/shared-types';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { PrimaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { TextField } from '@/components/ui/TextField';
import { ScreenTitle } from '@/components/ui/Typography';
import { ApiClientError } from '@/lib/api-client';
import { trackSubscriptionCreated, trackSubscriptionCreateFailedFromError } from '@/lib/analytics-events';
import { showAppAlert } from '@/lib/app-alert';
import { addBillingCycle, toIsoDate } from '@/lib/dates';
import { useCreateSubscription } from '@/lib/hooks/use-subscriptions';
import { navigateAfterSubscriptionsCreated } from '@/lib/navigation';
import { radius, typography } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n/use-translation';
import { useBottomTabInset, useThemedStyles } from '@/lib/use-theme';

export default function ManualAddScreen() {
  const { t } = useTranslation();
  const createSubscription = useCreateSubscription();
  const bottomInset = useBottomTabInset();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1 },
    content: { padding: 20 },
    fieldLabel: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginBottom: 8,
      fontWeight: '500',
    },
    cycleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
    cycleChip: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surfaceSolid,
    },
    cycleChipActive: {
      borderColor: c.indigo,
      backgroundColor: c.lavenderSoft,
    },
    cycleChipText: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      fontWeight: '500',
    },
    cycleChipTextActive: { color: c.indigo },
  }));
  const [customName, setCustomName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [renewalDate, setRenewalDate] = useState(() => {
    const next = addBillingCycle(new Date(), 'monthly');
    return toIsoDate(next);
  });

  const handleSave = async () => {
    const parsedAmount = Number(amount.replace(',', '.'));
    if (!customName.trim()) {
      showAppAlert(t.errors.subscriptionNameRequired);
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      showAppAlert(t.errors.invalidAmount);
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(renewalDate)) {
      showAppAlert(t.add.datesInvalid);
      return;
    }

    const today = toIsoDate(new Date());

    try {
      const created = await createSubscription.mutateAsync({
        customName: customName.trim(),
        amount: parsedAmount,
        currency: 'TRY',
        billingCycle,
        startDate: today,
        nextRenewalDate: renewalDate,
      });
      trackSubscriptionCreated({ source: 'manual', providerName: customName.trim() });
      navigateAfterSubscriptionsCreated([{ id: created.id }]);
    } catch (error) {
      trackSubscriptionCreateFailedFromError({ source: 'manual' }, error);
      const message =
        error instanceof ApiClientError ? error.message : t.errors.saveFailed;
      showAppAlert(message);
    }
  };

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScreenHeader />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenTitle subtitle={t.add.manualHint}>{t.add.manualTitle}</ScreenTitle>

          <GlassCard>
            <TextField
              label={t.add.nameLabel}
              value={customName}
              onChangeText={setCustomName}
              placeholder={t.add.namePlaceholder}
            />
            <TextField
              label={t.add.amountLabel}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder={t.add.amountPlaceholder}
            />

            <Text style={styles.fieldLabel}>{t.add.cycleLabel}</Text>
            <View style={styles.cycleRow}>
              {BILLING_CYCLES.map((cycle) => (
                <Pressable
                  key={cycle}
                  onPress={() => {
                    setBillingCycle(cycle);
                    setRenewalDate(toIsoDate(addBillingCycle(new Date(), cycle)));
                  }}
                  style={[styles.cycleChip, billingCycle === cycle && styles.cycleChipActive]}
                >
                  <Text
                    style={[
                      styles.cycleChipText,
                      billingCycle === cycle && styles.cycleChipTextActive,
                    ]}
                  >
                    {t.add.cycles[cycle]}
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextField
              label={t.add.renewalLabel}
              value={renewalDate}
              onChangeText={setRenewalDate}
              placeholder={t.add.dateExample}
              autoCapitalize="none"
            />

            <PrimaryButton
              label={createSubscription.isPending ? t.add.saving : t.add.save}
              onPress={() => void handleSave()}
              loading={createSubscription.isPending}
              style={{ width: '100%' }}
            />
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
