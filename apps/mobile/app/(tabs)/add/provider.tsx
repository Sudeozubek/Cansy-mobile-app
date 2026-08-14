import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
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
import { radius, typography } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n/use-translation';
import { useBottomTabInset, useTheme, useThemedStyles } from '@/lib/use-theme';

export default function ProviderPickerScreen() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const { data, isLoading } = useProviders(search);
  const bottomInset = useBottomTabInset();
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1, paddingHorizontal: 20 },
    search: {
      backgroundColor: c.surfaceSolid,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: typography.body.fontSize,
      color: c.ink,
      marginBottom: 16,
    },
    loader: { marginTop: 24 },
    list: { flex: 1 },
    listContent: { paddingBottom: 24 },
    row: { marginBottom: 10 },
    rowInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    meta: { flex: 1 },
    name: { fontSize: typography.body.fontSize, fontWeight: '600', color: c.inkNavy },
    category: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginTop: 2,
    },
  }));

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScreenHeader />
        <ScreenTitle subtitle={t.add.catalogHint}>{t.add.catalog}</ScreenTitle>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t.add.searchPlaceholder}
          placeholderTextColor={colors.inkTertiary}
          style={styles.search}
        />

        {isLoading ? (
          <ActivityIndicator color={colors.indigo} style={styles.loader} />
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
                    <Ionicons name="create-outline" size={18} color={colors.inkTertiary} />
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
