import { Pressable, Text, View } from 'react-native';
import { typography } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n/use-translation';
import { useThemedStyles } from '@/lib/use-theme';

interface ReminderDayChipsProps {
  options: number[];
  selected: number;
  onSelect: (days: number) => void;
  disabled?: boolean;
}

export function ReminderDayChips({
  options,
  selected,
  onSelect,
  disabled = false,
}: ReminderDayChipsProps) {
  const { t } = useTranslation();
  const styles = useThemedStyles((c) => ({
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: c.surfaceSolid,
      borderWidth: 1,
      borderColor: c.border,
    },
    chipSelected: { backgroundColor: c.indigo, borderColor: c.indigo },
    chipDisabled: { opacity: 0.5 },
    text: { fontSize: typography.caption.fontSize, color: c.inkNavy, fontWeight: '500' },
    textSelected: { color: c.onPrimary },
  }));

  return (
    <View style={styles.row}>
      {options.map((days) => {
        const isSelected = selected === days;
        return (
          <Pressable
            key={days}
            style={[
              styles.chip,
              isSelected && styles.chipSelected,
              disabled && styles.chipDisabled,
            ]}
            onPress={() => onSelect(days)}
            disabled={disabled}
          >
            <Text style={[styles.text, isSelected && styles.textSelected]}>
              {t.settings.daysBefore.replace('{days}', String(days))}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
