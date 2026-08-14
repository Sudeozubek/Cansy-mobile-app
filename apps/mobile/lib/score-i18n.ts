import type { CansyScoreBand, CansyScoreReasonCode } from '@cansy/domain';
import { getT } from '@/lib/i18n';

const REASON_CODES = new Set<string>([
  'high_spend_share',
  'significant_spend_share',
  'meaningful_spend_share',
  'weekly_billing',
  'major_price_increase',
  'moderate_price_increase',
  'renewal_within_3_days',
  'renewal_within_7_days',
  'marked_for_review',
  'balanced',
]);

export function formatScoreBandLabel(band: CansyScoreBand): string {
  return getT().score.bands[band];
}

/** Maps API reason codes to localized copy (passes through legacy Turkish sentences). */
export function formatScoreReason(reason: string): string {
  if (!REASON_CODES.has(reason)) {
    return reason;
  }
  const t = getT();
  return t.score.reasons[reason as CansyScoreReasonCode];
}
