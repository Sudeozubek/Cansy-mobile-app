import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { openSubscriptionDetail } from '@/lib/navigation';
import { Ionicons } from '@expo/vector-icons';
import type { SubscriptionPublic } from '@cansy/shared-types';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { QueryStateView } from '@/components/QueryStateView';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { SwipeableCancelledSubscriptionRow } from '@/components/SwipeableCancelledSubscriptionRow';
import { ScreenTitle } from '@/components/ui/Typography';
import { ApiClientError } from '@/lib/api-client';
import { trackSubscriptionDeleted } from '@/lib/analytics-events';
import { showAppAlert } from '@/lib/app-alert';
import { useDeleteSubscription, useSubscriptions } from '@/lib/hooks/use-subscriptions';
import { typography } from '@/lib/theme';
import { getT } from '@/lib/i18n';
import { useTranslation } from '@/lib/i18n/use-translation';
import { useBottomTabInset, useTheme, useThemedStyles } from '@/lib/use-theme';

type SubscriptionFilter = 'all' | 'active' | 'upcoming' | 'cancelled';

const FILTERS: SubscriptionFilter[] = ['all', 'active', 'upcoming', 'cancelled'];

function filterLabel(filter: SubscriptionFilter): string {
  const t = getT();
  switch (filter) {
    case 'all':
      return t.subscriptions.filterAll;
    case 'active':
      return t.subscriptions.filterActive;
    case 'upcoming':
      return t.subscriptions.filterUpcoming;
    case 'cancelled':
      return t.subscriptions.filterCancelled;
  }
}

function matchesFilter(item: SubscriptionPublic, filter: SubscriptionFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'active':
      return item.status === 'active' || item.status === 'pending_cancel' || item.status === 'paused';
    case 'upcoming':
      return (
        item.status !== 'cancelled' &&
        item.daysUntilRenewal >= 0 &&
        item.daysUntilRenewal <= 14
      );
    case 'cancelled':
      return item.status === 'cancelled';
  }
}

function isActiveSubscription(item: SubscriptionPublic): boolean {
  return item.status !== 'cancelled';
}

function SubscriptionSection({
  label,
  items,
  onDelete,
}: {
  label: string;
  items: SubscriptionPublic[];
  onDelete?: (id: string) => void;
}) {
  const styles = useThemedStyles((c) => ({
    sectionLabel: {
      fontSize: typography.label.fontSize,
      letterSpacing: typography.label.letterSpacing,
      textTransform: 'uppercase',
      color: c.inkTertiary,
      marginBottom: 10,
      marginTop: 4,
    },
    listCard: { marginBottom: 20 },
  }));

  if (items.length === 0) return null;

  return (
    <>
      <Text style={styles.sectionLabel}>{label}</Text>
      <GlassCard contentPadding={12} style={styles.listCard}>
        {items.map((item, index) => {
          const showDivider = index < items.length - 1;
          const onPress = () => openSubscriptionDetail(item.id, 'subscriptions');

          if (item.status === 'cancelled' && onDelete) {
            return (
              <SwipeableCancelledSubscriptionRow
                key={item.id}
                subscription={item}
                showDivider={showDivider}
                onPress={onPress}
                onDelete={onDelete}
              />
            );
          }

          return (
            <SubscriptionCard
              key={item.id}
              subscription={item}
              showDivider={showDivider}
              onPress={onPress}
            />
          );
        })}
      </GlassCard>
    </>
  );
}

export default function SubscriptionsScreen() {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch } = useSubscriptions();
  const deleteSubscription = useDeleteSubscription();
  const [filter, setFilter] = useState<SubscriptionFilter>('all');
  const [query, setQuery] = useState('');
  const { colors } = useTheme();
  const bottomInset = useBottomTabInset();

  const handleDeleteCancelled = (id: string) => {
    deleteSubscription.mutate(id, {
      onSuccess: () => {
        trackSubscriptionDeleted({
          subscriptionId: id,
          source: 'list_swipe',
          wasCancelled: true,
        });
      },
      onError: (error) => {
        const message =
          error instanceof ApiClientError ? error.message : t.errors.deleteSubscription;
        showAppAlert(message);
      },
    });
  };
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1, padding: 20 },
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 16,
      backgroundColor: c.surfaceSolid,
      borderWidth: 1,
      borderColor: c.borderGlass,
      marginBottom: 14,
    },
    searchInput: {
      flex: 1,
      fontSize: typography.body.fontSize,
      color: c.inkNavy,
      padding: 0,
    },
    filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: c.surfaceSolid,
      borderWidth: 1,
      borderColor: c.border,
    },
    filterChipSelected: { backgroundColor: c.indigo, borderColor: c.indigo },
    filterText: { fontSize: typography.caption.fontSize, fontWeight: '500', color: c.inkNavy },
    filterTextSelected: { color: c.onPrimary },
    scroll: { flexGrow: 1 },
    placeholder: { color: c.ink, fontWeight: '500' },
    hint: { color: c.inkSecondary, marginTop: 8 },
  }));

  const filtered = useMemo(() => {
    if (!data) return [];
    const normalizedQuery = query.trim().toLowerCase();
    return data.filter((item) => {
      if (!matchesFilter(item, filter)) return false;
      if (!normalizedQuery) return true;
      return item.providerName.toLowerCase().includes(normalizedQuery);
    });
  }, [data, filter, query]);

  const activeItems = useMemo(
    () => filtered.filter(isActiveSubscription),
    [filtered],
  );
  const cancelledItems = useMemo(
    () => filtered.filter((item) => item.status === 'cancelled'),
    [filtered],
  );

  const showSplitSections = filter === 'all' && cancelledItems.length > 0;
  const sectionLabel =
    filter === 'cancelled' ? t.subscriptions.sectionCancelled : t.subscriptions.sectionActive;

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScreenTitle>{t.tabs.subscriptions}</ScreenTitle>

        <View style={styles.filterRow}>
          {FILTERS.map((item) => {
            const selected = filter === item;
            return (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                style={[styles.filterChip, selected && styles.filterChipSelected]}
              >
                <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                  {filterLabel(item)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={colors.inkTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t.subscriptions.searchPlaceholder}
            placeholderTextColor={colors.inkTertiary}
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <QueryStateView
          isPending={isPending}
          isError={isError}
          data={data}
          onRetry={() => void refetch()}
        >
          {(items) =>
            !items.length ? (
              <>
                <Text style={styles.placeholder}>{t.subscriptions.empty}</Text>
                <Text style={styles.hint}>{t.subscriptions.emptyHint}</Text>
              </>
            ) : filtered.length === 0 ? (
              <Text style={styles.placeholder}>{t.subscriptions.empty}</Text>
            ) : (
              <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}
              >
                {showSplitSections ? (
                  <>
                    <SubscriptionSection
                      label={t.subscriptions.sectionActive}
                      items={activeItems}
                    />
                    <SubscriptionSection
                      label={t.subscriptions.sectionCancelled}
                      items={cancelledItems}
                      onDelete={handleDeleteCancelled}
                    />
                  </>
                ) : (
                  <SubscriptionSection
                    label={sectionLabel}
                    items={filtered}
                    onDelete={filter === 'cancelled' ? handleDeleteCancelled : undefined}
                  />
                )}
              </ScrollView>
            )
          }
        </QueryStateView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
