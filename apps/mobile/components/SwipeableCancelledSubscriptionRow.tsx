import { useRef } from 'react';
import { Pressable, Text } from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { Ionicons } from '@expo/vector-icons';
import type { SubscriptionPublic } from '@cansy/shared-types';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useThemedStyles, useTheme } from '@/lib/use-theme';

const DELETE_ACTION_WIDTH = 88;

interface SwipeableCancelledSubscriptionRowProps {
  subscription: SubscriptionPublic;
  showDivider?: boolean;
  onPress?: () => void;
  onDelete: (id: string) => void;
}

export function SwipeableCancelledSubscriptionRow({
  subscription,
  showDivider,
  onPress,
  onDelete,
}: SwipeableCancelledSubscriptionRowProps) {
  const { t } = useTranslation();
  const swipeableRef = useRef<Swipeable>(null);
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    deleteAction: {
      width: DELETE_ACTION_WIDTH,
      backgroundColor: c.danger,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 4,
    },
    deleteLabel: {
      color: c.onPrimary,
      fontSize: typography.caption.fontSize,
      fontWeight: '600',
    },
  }));

  const handleDelete = () => {
    swipeableRef.current?.close();
    onDelete(subscription.id);
  };

  const renderRightActions = () => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.subscriptions.delete}
      onPress={handleDelete}
      style={styles.deleteAction}
    >
      <Ionicons name="trash-outline" size={22} color={colors.onPrimary} />
      <Text style={styles.deleteLabel}>{t.subscriptions.delete}</Text>
    </Pressable>
  );

  return (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      overshootRight={false}
      friction={2}
    >
      <SubscriptionCard
        subscription={subscription}
        showDivider={showDivider}
        onPress={onPress}
      />
    </Swipeable>
  );
}
