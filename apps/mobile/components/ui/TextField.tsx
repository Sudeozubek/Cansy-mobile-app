import { Text, TextInput, type TextInputProps } from 'react-native';
import { radius, typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface TextFieldProps extends TextInputProps {
  label: string;
}

export function TextField({ label, style, ...props }: TextFieldProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    label: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginBottom: 6,
      fontWeight: '500',
    },
    input: {
      backgroundColor: c.surfaceSolid,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: typography.body.fontSize,
      color: c.ink,
      marginBottom: 14,
    },
  }));

  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.inkTertiary}
        style={[styles.input, style]}
        autoCapitalize="none"
        {...props}
      />
    </>
  );
}
