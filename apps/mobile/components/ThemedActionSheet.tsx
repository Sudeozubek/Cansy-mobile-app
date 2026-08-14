import { View } from 'react-native';
import { Text } from 'react-native';
import {
  DangerOutlineButton,
  OutlineButton,
  SecondaryButton,
} from '@/components/ui/Button';
import { GlassBottomSheet } from '@/components/ui/GlassBottomSheet';
import { typography } from '@/lib/theme';
import { useThemedStyles } from '@/lib/use-theme';

export interface ActionSheetOption {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

interface ThemedActionSheetProps {
  visible: boolean;
  title?: string;
  message?: string;
  options: ActionSheetOption[];
  cancelLabel: string;
  onClose: () => void;
}

export function ThemedActionSheet({
  visible,
  title,
  message,
  options,
  cancelLabel,
  onClose,
}: ThemedActionSheetProps) {
  const styles = useThemedStyles((c) => ({
    title: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      marginBottom: 4,
      textAlign: 'center',
    },
    message: {
      fontSize: typography.caption.fontSize,
      lineHeight: 20,
      color: c.inkSecondary,
      marginBottom: 8,
      textAlign: 'center',
    },
    options: { gap: 10 },
    fullWidth: { width: '100%' },
    cancel: { marginTop: 4 },
  }));

  return (
    <GlassBottomSheet visible={visible} onClose={onClose} dismissLabel={cancelLabel}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <View style={styles.options}>
        {options.map((option) => {
          const handlePress = () => {
            onClose();
            option.onPress();
          };

          if (option.destructive) {
            return (
              <DangerOutlineButton
                key={option.label}
                label={option.label}
                onPress={handlePress}
                style={styles.fullWidth}
              />
            );
          }

          return (
            <OutlineButton
              key={option.label}
              label={option.label}
              onPress={handlePress}
              style={styles.fullWidth}
            />
          );
        })}
      </View>
      <SecondaryButton
        label={cancelLabel}
        onPress={onClose}
        style={[styles.fullWidth, styles.cancel]}
      />
    </GlassBottomSheet>
  );
}
