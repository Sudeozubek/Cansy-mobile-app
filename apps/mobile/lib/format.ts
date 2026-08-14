import type { BillingCycle } from '@cansy/shared-types';
import { formatLongDate, formatShortDate } from '@cansy/domain';
import { t } from '@/lib/i18n';

export function formatMoney(amount: number, currency = 'TRY'): string {
  if (currency === 'TRY') {
    return `₺${amount.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}`;
  }
  return `${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`;
}

export function formatRenewalLabel(daysUntilRenewal: number): string {
  if (daysUntilRenewal === 0) return 'Bugün yenileniyor';
  if (daysUntilRenewal === 1) return 'Yarın yenileniyor';
  if (daysUntilRenewal < 0) return 'Yenileme geçti';
  return `${daysUntilRenewal} gün sonra yenileniyor`;
}

export { formatLongDate, formatShortDate };

const CYCLE_SUFFIX: Record<BillingCycle, string> = {
  weekly: 'hafta',
  monthly: 'ay',
  quarterly: 'çeyrek',
  yearly: 'yıl',
};

export function formatBillingCycle(cycle: BillingCycle): string {
  return t.add.cycles[cycle];
}

export function formatPriceWithCycle(
  amount: number,
  currency: string,
  cycle: BillingCycle,
): string {
  return `${formatMoney(amount, currency)}/${CYCLE_SUFFIX[cycle]}`;
}
