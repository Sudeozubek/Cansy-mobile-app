import type { BillingCycle, ImportCandidatePublic } from '@cansy/shared-types';
import { BILLING_CYCLES } from '@cansy/shared-types';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { GlassCard } from '@/components/ui/GlassCard';
import { TextField } from '@/components/ui/TextField';
import { formatMoney } from '@/lib/format';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

export interface ImportCandidateEdits {
  amount: string;
  billingCycle: BillingCycle;
  nextRenewalDate: string;
}

interface ImportReviewCandidateCardProps {
  candidate: ImportCandidatePublic;
  selected: boolean;
  edits: ImportCandidateEdits;
  expanded: boolean;
  onToggle: () => void;
  onToggleExpand: () => void;
  onEditChange: (patch: Partial<ImportCandidateEdits>) => void;
}

export function ImportReviewCandidateCard({
  candidate,
  selected,
  edits,
  expanded,
  onToggle,
  onToggleExpand,
  onEditChange,
}: ImportReviewCandidateCardProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    card: { marginBottom: 10 },
    cardSelected: { borderColor: c.indigo },
    row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
    body: { flex: 1 },
    name: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    meta: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
    confidence: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkTertiary,
    },
    editToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 10,
    },
    editToggleText: {
      fontSize: typography.caption.fontSize,
      fontWeight: '500',
      color: c.indigo,
    },
    editSection: {
      marginTop: 14,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: c.border,
    },
    fieldLabel: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginBottom: 8,
      fontWeight: '500',
    },
    cycleRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 4,
    },
    cycleChip: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surfaceSolid,
    },
    cycleChipActive: {
      borderColor: c.indigo,
      backgroundColor: c.lavenderSoft,
    },
    cycleChipText: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
    cycleChipTextActive: {
      color: c.indigo,
      fontWeight: '600',
    },
  }));

  const displayAmount = edits.amount
    ? formatMoney(Number(edits.amount.replace(',', '.')), candidate.currency ?? 'TRY')
    : '—';

  return (
    <GlassCard style={[styles.card, selected && styles.cardSelected]}>
      <View style={styles.row}>
        <Pressable onPress={onToggle} hitSlop={8} accessibilityRole="checkbox">
          <Ionicons
            name={selected ? 'checkbox' : 'square-outline'}
            size={22}
            color={selected ? colors.indigo : colors.inkTertiary}
          />
        </Pressable>
        <Pressable style={styles.body} onPress={onToggleExpand}>
          <Text style={styles.name}>{candidate.providerName ?? candidate.merchant}</Text>
          <Text style={styles.meta}>
            {displayAmount}
            {edits.billingCycle ? ` · ${t.add.cycles[edits.billingCycle]}` : ''}
            {edits.nextRenewalDate ? ` · ${edits.nextRenewalDate}` : ''}
          </Text>
          {candidate.confidence !== null ? (
            <Text style={styles.confidence}>
              {t.import.confidence.replace(
                '{pct}',
                String(Math.round(candidate.confidence * 100)),
              )}
            </Text>
          ) : null}
          {selected ? (
            <View style={styles.editToggle}>
              <Ionicons
                name={expanded ? 'chevron-up' : 'create-outline'}
                size={14}
                color={colors.indigo}
              />
              <Text style={styles.editToggleText}>
                {expanded ? t.import.collapseEdits : t.import.editFields}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {selected && expanded ? (
        <View style={styles.editSection}>
          <TextField
            label={t.import.amountLabel}
            value={edits.amount}
            onChangeText={(amount) => onEditChange({ amount })}
            keyboardType="decimal-pad"
            placeholder={t.add.amountPlaceholder}
          />
          <Text style={styles.fieldLabel}>{t.import.cycleLabel}</Text>
          <View style={styles.cycleRow}>
            {BILLING_CYCLES.map((cycle) => (
              <Pressable
                key={cycle}
                onPress={() => onEditChange({ billingCycle: cycle })}
                style={[styles.cycleChip, edits.billingCycle === cycle && styles.cycleChipActive]}
              >
                <Text
                  style={[
                    styles.cycleChipText,
                    edits.billingCycle === cycle && styles.cycleChipTextActive,
                  ]}
                >
                  {t.add.cycles[cycle]}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextField
            label={t.import.renewalLabel}
            value={edits.nextRenewalDate}
            onChangeText={(nextRenewalDate) => onEditChange({ nextRenewalDate })}
            placeholder={t.add.dateExample}
          />
        </View>
      ) : null}
    </GlassCard>
  );
}
