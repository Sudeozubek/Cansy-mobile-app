import type { EngagementTier } from '@cansy/shared-types';

export const TIER_LABELS: Record<EngagementTier, string> = {
  new: 'Yeni',
  inactive: 'Geri dönmedi',
  dormant: 'Uykuda',
  low: 'Düşük',
  medium: 'Orta',
  high: 'Yüksek',
};

export function tierBadgeClass(tier: EngagementTier): string {
  return `badge badge-tier-${tier}`;
}

export const STATUS_LABELS: Record<string, string> = {
  active: 'Aktif',
  suspended: 'Askıda',
  deleted: 'Silinmiş',
};

export function statusBadgeClass(status: string): string {
  if (status === 'active') return 'badge badge-active';
  if (status === 'suspended') return 'badge badge-suspended';
  return 'badge badge-deleted';
}
