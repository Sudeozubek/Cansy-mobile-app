import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { DangerButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { formatMoney, formatRenewalLabel } from '@/lib/format';
import { useDeleteSubscription, useSubscription } from '@/lib/hooks/use-subscriptions';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';

export default function SubscriptionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useSubscription(id ?? '');
  const deleteSubscription = useDeleteSubscription();

  const handleDelete = () => {
    Alert.alert('Cansy', t.subscriptions.deleteConfirm, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.subscriptions.delete,
        style: 'destructive',
        onPress: () => {
          void deleteSubscription.mutateAsync(id!, {
            onSuccess: () => router.replace('/(tabs)/subscriptions'),
          });
        },
      },
    ]);
  };

  if (isLoading || !data) {
    return (
      <AtmosphereBackground style={styles.center}>
        <ActivityIndicator color={colors.light.indigo} />
      </AtmosphereBackground>
    );
  }

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenTitle>{data.providerName}</ScreenTitle>

        <GlassCard>
          <DetailRow label="Plan" value={data.planName ?? '—'} />
          <DetailRow
            label="Tutar"
            value={formatMoney(data.amount, data.currency)}
          />
          <DetailRow label="Döngü" value={data.billingCycle} />
          <DetailRow
            label="Yenileme"
            value={formatRenewalLabel(data.daysUntilRenewal)}
          />
          {data.cansScore !== null ? (
            <DetailRow label="Cansy Score" value={String(data.cansScore)} />
          ) : null}
        </GlassCard>

        <DangerButton
          label={t.subscriptions.delete}
          onPress={handleDelete}
          loading={deleteSubscription.isPending}
          style={styles.delete}
        />
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  safe: { flex: 1, padding: 20 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  label: { color: colors.light.inkSecondary, fontSize: typography.caption.fontSize },
  value: {
    color: colors.light.inkNavy,
    fontSize: typography.body.fontSize,
    fontWeight: '500',
  },
  delete: { marginTop: 24 },
});
