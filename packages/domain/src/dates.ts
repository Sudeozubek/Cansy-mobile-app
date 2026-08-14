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

const MONTH_LABELS_LONG_TR = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const;

function parseIsoDateParts(isoDate: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) {
    throw new Error(`Invalid date: ${isoDate}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(`Invalid date: ${isoDate}`);
  }

  return { year, month, day };
}

/** Format YYYY-MM-DD (or ISO datetime) as `14 Ağu` — deterministic, no locale. */
export function formatShortDate(isoDate: string): string {
  const { day, month } = parseIsoDateParts(isoDate);
  return `${day} ${MONTH_LABELS_TR[month - 1]}`;
}

/** Format YYYY-MM-DD (or ISO datetime) as `23 Mayıs 2025`. */
export function formatLongDate(isoDate: string): string {
  const { year, month, day } = parseIsoDateParts(isoDate);
  return `${day} ${MONTH_LABELS_LONG_TR[month - 1]} ${year}`;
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

/** Calendar month key for monthly savings insights — `YYYY-MM` in the user's timezone. */
export function getInsightPeriodMonth(date: Date, timeZone = 'Europe/Istanbul'): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(date);

  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  if (!year || !month) {
    throw new Error('Unable to resolve insight period month');
  }

  return `${year}-${month}`;
}

/** Human label for `YYYY-MM` period keys — e.g. `Ağustos 2026` / `August 2026`. */
export function formatInsightPeriodLabel(
  periodMonth: string,
  locale: 'tr' | 'en' = 'tr',
): string {
  const match = /^(\d{4})-(\d{2})$/.exec(periodMonth);
  if (!match) {
    throw new Error(`Invalid period month: ${periodMonth}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) {
    throw new Error(`Invalid period month: ${periodMonth}`);
  }

  if (locale === 'en') {
    return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }

  return `${MONTH_LABELS_LONG_TR[month - 1]} ${year}`;
}
