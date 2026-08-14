import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { typography } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n/use-translation';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface ScreenHeaderProps {
  title?: string;
  onBack?: () => void;
  onMenuPress?: () => void;
}

export function ScreenHeader({ title, onBack, onMenuPress }: ScreenHeaderProps) {
  const { t } = useTranslation();
  const handleBack = onBack ?? (() => router.back());
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      minHeight: 36,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    backLabel: {
      fontSize: typography.body.fontSize,
      color: c.indigo,
      fontWeight: '500',
    },
    title: {
      marginLeft: 12,
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      flex: 1,
    },
    menuButton: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 'auto',
    },
  }));

  return (
    <View style={styles.row}>
      <Pressable onPress={handleBack} style={styles.backButton} hitSlop={8}>
        <Ionicons name="chevron-back" size={22} color={colors.indigo} />
        <Text style={styles.backLabel}>{t.common.back}</Text>
      </Pressable>
      {title ? <Text style={styles.title}>{title}</Text> : <View style={{ flex: 1 }} />}
      {onMenuPress ? (
        <Pressable onPress={onMenuPress} style={styles.menuButton} hitSlop={8}>
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.inkNavy} />
        </Pressable>
      ) : null}
    </View>
  );
}
