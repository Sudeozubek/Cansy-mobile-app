import { Pressable, Text, View } from 'react-native';
import { APP_LOCALES, type AppLocale } from '@/lib/i18n/locale';
import { typography } from '@/lib/theme';
import { useThemedStyles } from '@/lib/use-theme';

const LOCALE_LABEL: Record<AppLocale, string> = {
  tr: 'TR',
  en: 'EN',
};

interface LanguageChipsProps {
  selected: AppLocale;
  onSelect: (locale: AppLocale) => void;
  disabled?: boolean;
}

export function LanguageChips({ selected, onSelect, disabled = false }: LanguageChipsProps) {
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
    chipText: { fontSize: typography.caption.fontSize, color: c.inkNavy, fontWeight: '500' },
    chipTextSelected: { color: c.onPrimary },
  }));

  return (
    <View style={styles.row}>
      {APP_LOCALES.map((locale) => {
        const isSelected = selected === locale;
        return (
          <Pressable
            key={locale}
            style={[styles.chip, isSelected && styles.chipSelected]}
            onPress={() => onSelect(locale)}
            disabled={disabled}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
              {LOCALE_LABEL[locale]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
