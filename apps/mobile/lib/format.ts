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

export { formatShortDate } from '@cansy/domain';
