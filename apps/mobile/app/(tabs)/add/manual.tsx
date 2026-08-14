import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import type { BillingCycle } from '@cansy/shared-types';
import { BILLING_CYCLES } from '@cansy/shared-types';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { PrimaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { TextField } from '@/components/ui/TextField';
import { ScreenTitle } from '@/components/ui/Typography';
import { ApiClientError } from '@/lib/api-client';
import { addBillingCycle, toIsoDate } from '@/lib/dates';
import { useCreateSubscription } from '@/lib/hooks/use-subscriptions';
import { colors, radius, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { useBottomTabInset } from '@/lib/use-theme';

export default function ManualAddScreen() {
  const createSubscription = useCreateSubscription();
  const bottomInset = useBottomTabInset();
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
      Alert.alert('Cansy', 'Abonelik adı gerekli.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Cansy', 'Geçerli bir tutar gir.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(renewalDate)) {
      Alert.alert('Cansy', 'Yenileme tarihi YYYY-AA-GG formatında olmalı.');
      return;
    }

    const today = toIsoDate(new Date());

    try {
      await createSubscription.mutateAsync({
        customName: customName.trim(),
        amount: parsedAmount,
        currency: 'TRY',
        billingCycle,
        startDate: today,
        nextRenewalDate: renewalDate,
      });
      router.replace('/(tabs)/subscriptions');
    } catch (error) {
      const message =
        error instanceof ApiClientError ? error.message : 'Kaydedilemedi. Tekrar dene.';
      Alert.alert('Cansy', message);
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
              placeholder="Örn. Yerel spor salonu"
            />
            <TextField
              label={t.add.amountLabel}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="199.99"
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
              placeholder="2026-09-13"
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

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20 },
  fieldLabel: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    marginBottom: 8,
    fontWeight: '500',
  },
  cycleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  cycleChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.light.border,
    backgroundColor: colors.light.surfaceSolid,
  },
  cycleChipActive: {
    borderColor: colors.light.indigo,
    backgroundColor: colors.light.lavenderSoft,
  },
  cycleChipText: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    fontWeight: '500',
  },
  cycleChipTextActive: { color: colors.light.indigo },
});
