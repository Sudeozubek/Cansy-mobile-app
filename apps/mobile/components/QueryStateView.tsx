import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { typography } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n/use-translation';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface QueryStateViewProps<T> {
  isPending: boolean;
  isError: boolean;
  data: T | undefined;
  onRetry?: () => void;
  children: (data: T) => ReactNode;
}

export function QueryStateView<T>({
  isPending,
  isError,
  data,
  onRetry,
  children,
}: QueryStateViewProps<T>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    spinner: { marginTop: 40 },
    errorWrap: { marginTop: 24, alignItems: 'center', gap: 12 },
    errorText: {
      textAlign: 'center',
      fontSize: typography.body.fontSize,
      color: c.inkSecondary,
      lineHeight: 22,
    },
    retryButton: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      backgroundColor: c.indigo,
    },
    retryText: {
      color: c.onPrimary,
      fontSize: typography.caption.fontSize,
      fontWeight: '600',
    },
  }));

  if (isPending) {
    return <ActivityIndicator color={colors.indigo} style={styles.spinner} />;
  }

  if (isError || data === undefined) {
    return (
      <View style={styles.errorWrap}>
        <Text style={styles.errorText}>{t.common.loadError}</Text>
        {onRetry ? (
          <Pressable onPress={onRetry} style={styles.retryButton}>
            <Text style={styles.retryText}>{t.common.retry}</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return <>{children(data)}</>;
}
