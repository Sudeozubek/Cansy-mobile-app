import { ActivityIndicator, FlatList, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { useSubscriptions } from '@/lib/hooks/use-subscriptions';
import { colors } from '@/lib/theme';
import { t } from '@/lib/i18n';

export default function SubscriptionsScreen() {
  const { data, isLoading } = useSubscriptions();

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenTitle>{t.tabs.subscriptions}</ScreenTitle>

        {isLoading ? (
          <ActivityIndicator color={colors.light.indigo} />
        ) : !data?.length ? (
          <>
            <Text style={styles.placeholder}>{t.subscriptions.empty}</Text>
            <Text style={styles.hint}>{t.subscriptions.emptyHint}</Text>
          </>
        ) : (
          <FlatList
            data={data}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <SubscriptionCard
                subscription={item}
                onPress={() => router.push(`/(tabs)/subscriptions/${item.id}`)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
  list: { paddingBottom: 24 },
  placeholder: { color: colors.light.ink, fontWeight: '500' },
  hint: { color: colors.light.inkSecondary, marginTop: 8 },
});
