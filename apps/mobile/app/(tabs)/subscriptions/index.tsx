import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { openSubscriptionDetail } from '@/lib/navigation';
import { Ionicons } from '@expo/vector-icons';
import type { SubscriptionPublic } from '@cansy/shared-types';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { QueryStateView } from '@/components/QueryStateView';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { useSubscriptions } from '@/lib/hooks/use-subscriptions';
import { typography } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { useBottomTabInset, useTheme, useThemedStyles } from '@/lib/use-theme';

type SubscriptionFilter = 'all' | 'active' | 'upcoming' | 'cancelled';

const FILTERS: SubscriptionFilter[] = ['all', 'active', 'upcoming', 'cancelled'];

function filterLabel(filter: SubscriptionFilter): string {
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

export default function SubscriptionsScreen() {
  const { data, isPending, isError, refetch } = useSubscriptions();
  const [filter, setFilter] = useState<SubscriptionFilter>('all');
  const [query, setQuery] = useState('');
  const { colors } = useTheme();
  const bottomInset = useBottomTabInset();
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
    filterTextSelected: { color: '#FFFFFF' },
    sectionLabel: {
      fontSize: typography.label.fontSize,
      letterSpacing: typography.label.letterSpacing,
      textTransform: 'uppercase',
      color: c.inkTertiary,
      marginBottom: 10,
    },
    list: { paddingBottom: 24 },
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

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]}>
        <ScreenTitle>{t.tabs.subscriptions}</ScreenTitle>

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
              <>
                <Text style={styles.sectionLabel}>{t.subscriptions.sectionActive}</Text>
                <FlatList
                  data={filtered}
                  keyExtractor={(item) => item.id}
                  contentContainerStyle={styles.list}
                  showsVerticalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <SubscriptionCard
                      subscription={item}
                      onPress={() => openSubscriptionDetail(item.id, 'subscriptions')}
                    />
                  )}
                />
              </>
            )
          }
        </QueryStateView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
