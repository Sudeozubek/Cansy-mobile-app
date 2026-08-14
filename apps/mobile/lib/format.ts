import type { BillingCycle } from '@cansy/shared-types';
import { formatLongDate, formatShortDate } from '@cansy/domain';
import type { AppLocale } from '@/lib/i18n/locale';
import { getLocale, getT } from '@/lib/i18n';

const CYCLE_PRICE_SUFFIX: Record<AppLocale, Record<BillingCycle, string>> = {
  tr: { weekly: 'hafta', monthly: 'ay', quarterly: 'çeyrek', yearly: 'yıl' },
  en: { weekly: 'wk', monthly: 'mo', quarterly: 'qtr', yearly: 'yr' },
};

export function formatMoney(amount: number, currency = 'TRY'): string {
  const numberLocale = getLocale() === 'en' ? 'en-US' : 'tr-TR';
  if (currency === 'TRY') {
    return `₺${amount.toLocaleString(numberLocale, { maximumFractionDigits: 2 })}`;
  }
  return `${amount.toLocaleString(numberLocale, { maximumFractionDigits: 2 })} ${currency}`;
}

export function formatRenewalLabel(daysUntilRenewal: number): string {
  const t = getT();
  if (daysUntilRenewal === 0) return t.subscriptions.renewalToday;
  if (daysUntilRenewal === 1) return t.subscriptions.renewalTomorrow;
  if (daysUntilRenewal < 0) return t.subscriptions.renewalOverdue;
  return t.subscriptions.renewalInDays.replace('{days}', String(daysUntilRenewal));
}

export { formatLongDate, formatShortDate };

export function formatBillingCycle(cycle: BillingCycle): string {
  return getT().add.cycles[cycle];
}

export function formatPriceWithCycle(
  amount: number,
  currency: string,
  cycle: BillingCycle,
): string {
  const suffix = CYCLE_PRICE_SUFFIX[getLocale()][cycle];
  return `${formatMoney(amount, currency)}/${suffix}`;
}
