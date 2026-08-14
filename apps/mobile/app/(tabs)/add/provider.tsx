import { useState } from 'react';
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
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { ProviderLogo } from '@/components/ProviderLogo';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { useProviders } from '@/lib/hooks/use-providers';
import { colors, radius, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { useBottomTabInset } from '@/lib/use-theme';

export default function ProviderPickerScreen() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useProviders(search);
  const bottomInset = useBottomTabInset();

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScreenHeader />
        <ScreenTitle subtitle={t.add.catalogHint}>{t.add.catalog}</ScreenTitle>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t.add.searchPlaceholder}
          placeholderTextColor={colors.light.inkTertiary}
          style={styles.search}
        />

        {isLoading ? (
          <ActivityIndicator color={colors.light.indigo} style={styles.loader} />
        ) : (
          <FlatList
            style={styles.list}
            data={data ?? []}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
            renderItem={({ item }) => (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/add/plan',
                    params: { providerId: item.id },
                  })
                }
              >
                <GlassCard style={styles.row}>
                  <View style={styles.rowInner}>
                    <ProviderLogo
                      name={item.name}
                      slug={item.slug}
                      logoUrl={item.logoUrl}
                      size={48}
                    />
                    <View style={styles.meta}>
                      <Text style={styles.name}>{item.name}</Text>
                      <Text style={styles.category}>{item.category}</Text>
                    </View>
                    <Ionicons
                      name="create-outline"
                      size={18}
                      color={colors.light.inkTertiary}
                    />
                  </View>
                </GlassCard>
              </Pressable>
            )}
          />
        )}
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 20 },
  search: {
    backgroundColor: colors.light.surfaceSolid,
    borderWidth: 1,
    borderColor: colors.light.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: typography.body.fontSize,
    color: colors.light.ink,
    marginBottom: 16,
  },
  loader: { marginTop: 24 },
  list: { flex: 1 },
  listContent: { paddingBottom: 24 },
  row: { marginBottom: 10 },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  meta: { flex: 1 },
  name: { fontSize: typography.body.fontSize, fontWeight: '600', color: colors.light.inkNavy },
  category: { fontSize: typography.caption.fontSize, color: colors.light.inkSecondary, marginTop: 2 },
});
