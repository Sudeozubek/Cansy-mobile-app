import type { EngagementTier } from '@cansy/shared-types';
import { TIER_LABELS, tierBadgeClass } from '../lib/labels';

export function TierBadge({ tier }: { tier: EngagementTier }) {
  return <span className={tierBadgeClass(tier)}>{TIER_LABELS[tier]}</span>;
}
