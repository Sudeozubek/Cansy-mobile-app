import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '@/lib/theme';

interface ScreenHeaderProps {
  title?: string;
  onBack?: () => void;
}

export function ScreenHeader({ title, onBack }: ScreenHeaderProps) {
  const handleBack = onBack ?? (() => router.back());

  return (
    <View style={styles.row}>
      <Pressable onPress={handleBack} style={styles.backButton} hitSlop={8}>
        <Ionicons name="chevron-back" size={22} color={colors.light.indigo} />
        <Text style={styles.backLabel}>Geri</Text>
      </Pressable>
      {title ? <Text style={styles.title}>{title}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    minHeight: 36,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  backLabel: {
    fontSize: typography.body.fontSize,
    color: colors.light.indigo,
    fontWeight: '500',
  },
  title: {
    marginLeft: 12,
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
    flex: 1,
  },
});
