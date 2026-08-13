import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { SubscriptionPublic } from '@cansy/shared-types';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { useSubscriptions } from '@/lib/hooks/use-subscriptions';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';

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
  const { data, isLoading } = useSubscriptions();
  const [filter, setFilter] = useState<SubscriptionFilter>('all');
  const [query, setQuery] = useState('');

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
      <SafeAreaView style={styles.safe}>
        <ScreenTitle>{t.tabs.subscriptions}</ScreenTitle>

        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={colors.light.inkTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t.subscriptions.searchPlaceholder}
            placeholderTextColor={colors.light.inkTertiary}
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

        {isLoading ? (
          <ActivityIndicator color={colors.light.indigo} />
        ) : !data?.length ? (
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
                  onPress={() => router.push(`/(tabs)/subscriptions/${item.id}`)}
                />
              )}
            />
          </>
        )}
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: colors.light.surface,
    borderWidth: 1,
    borderColor: colors.light.borderGlass,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.body.fontSize,
    color: colors.light.inkNavy,
    padding: 0,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.light.surfaceSolid,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  filterChipSelected: {
    backgroundColor: colors.light.indigo,
    borderColor: colors.light.indigo,
  },
  filterText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '500',
    color: colors.light.inkNavy,
  },
  filterTextSelected: { color: '#FFFFFF' },
  sectionLabel: {
    fontSize: typography.label.fontSize,
    letterSpacing: typography.label.letterSpacing,
    textTransform: 'uppercase',
    color: colors.light.inkTertiary,
    marginBottom: 10,
  },
  list: { paddingBottom: 24 },
  placeholder: { color: colors.light.ink, fontWeight: '500' },
  hint: { color: colors.light.inkSecondary, marginTop: 8 },
});
