const MONTH_LABELS_TR = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
] as const;

/** Format YYYY-MM-DD (or ISO datetime) as `14 Ağu` — deterministic, no locale. */
export function formatShortDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) {
    throw new Error(`Invalid date: ${isoDate}`);
  }

  const day = Number(match[3]);
  const month = Number(match[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(`Invalid date: ${isoDate}`);
  }

  return `${day} ${MONTH_LABELS_TR[month - 1]}`;
}

export function sumAmounts(items: { amount: number }[]): number {
  return Math.round(items.reduce((sum, item) => sum + item.amount, 0) * 100) / 100;
}

export function filterRenewalsWithinDays<T extends { daysUntilRenewal: number }>(
  items: T[],
  maxDays: number,
): T[] {
  return items.filter((item) => item.daysUntilRenewal >= 0 && item.daysUntilRenewal <= maxDays);
}
