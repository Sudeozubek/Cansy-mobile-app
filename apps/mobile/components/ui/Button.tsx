import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
} from 'react-native';
import { radius, typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

type ButtonVariant = 'primary' | 'danger' | 'ghost';

interface ButtonProps extends PressableProps {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
}

export function Button({
  label,
  variant = 'primary',
  loading,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;

  const styles = useThemedStyles((c) => ({
    base: {
      minHeight: 50,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    pressed: { transform: [{ scale: 0.98 }] },
    disabled: { opacity: 0.6 },
    label: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
    },
    primary: { backgroundColor: c.indigo },
    danger: { backgroundColor: c.danger },
    ghost: { backgroundColor: 'transparent' },
    labelPrimary: { color: '#FFFFFF' },
    labelDanger: { color: '#FFFFFF' },
    labelGhost: { color: c.indigo },
  }));

  const variantStyle =
    variant === 'primary' ? styles.primary : variant === 'danger' ? styles.danger : styles.ghost;
  const labelStyle =
    variant === 'primary'
      ? styles.labelPrimary
      : variant === 'danger'
        ? styles.labelDanger
        : styles.labelGhost;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={(state) => [
        styles.base,
        variantStyle,
        state.pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? colors.indigo : '#FFFFFF'} />
      ) : (
        <Text style={[styles.label, labelStyle]}>{label}</Text>
      )}
    </Pressable>
  );
}

export const PrimaryButton = (props: Omit<ButtonProps, 'variant'>) => (
  <Button {...props} variant="primary" />
);

export const DangerButton = (props: Omit<ButtonProps, 'variant'>) => (
  <Button {...props} variant="danger" />
);

export const GhostButton = (props: Omit<ButtonProps, 'variant'>) => (
  <Button {...props} variant="ghost" />
);
