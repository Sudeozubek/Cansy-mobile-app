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

export const TICKET_STATUS_LABELS: Record<string, string> = {
  open: 'Açık',
  in_progress: 'İşlemde',
  resolved: 'Çözüldü',
  closed: 'Kapatıldı',
};

export const TICKET_CATEGORY_LABELS: Record<string, string> = {
  general: 'Genel',
  bug: 'Hata',
  billing: 'Ödeme',
  import: 'İçe aktarma',
  other: 'Diğer',
};

export function ticketStatusBadgeClass(status: string): string {
  if (status === 'open') return 'badge badge-ticket-open';
  if (status === 'in_progress') return 'badge badge-ticket-progress';
  if (status === 'resolved') return 'badge badge-ticket-resolved';
  return 'badge badge-ticket-closed';
}
