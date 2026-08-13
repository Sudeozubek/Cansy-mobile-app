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
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { useProviders } from '@/lib/hooks/use-providers';
import { colors, radius, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';

export default function ProviderPickerScreen() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useProviders(search);

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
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
          <ActivityIndicator color={colors.light.indigo} />
        ) : (
          <FlatList
            data={data ?? []}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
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
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.name.slice(0, 1)}</Text>
                  </View>
                  <View style={styles.meta}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.category}>{item.category}</Text>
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
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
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
  list: { paddingBottom: 24 },
  row: { marginBottom: 10 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.lavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarText: { fontWeight: '600', color: colors.light.indigo },
  meta: {},
  name: { fontSize: typography.body.fontSize, fontWeight: '600', color: colors.light.inkNavy },
  category: { fontSize: typography.caption.fontSize, color: colors.light.inkSecondary, marginTop: 2 },
});
