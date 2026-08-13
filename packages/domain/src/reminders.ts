/** Allowed reminder lead times (days before renewal). */
export const REMINDER_DAY_OPTIONS = [1, 3, 7, 14] as const;

export type ReminderDaysBefore = (typeof REMINDER_DAY_OPTIONS)[number];

export function isReminderDaysBefore(value: number): value is ReminderDaysBefore {
  return (REMINDER_DAY_OPTIONS as readonly number[]).includes(value);
}

/**
 * When to fire a renewal reminder.
 * Renewal dates are stored as UTC noon; reminder fires at 09:00 UTC on the target day.
 */
export function calculateReminderScheduledFor(
  nextRenewalDate: Date,
  daysBefore: number,
): Date {
  if (daysBefore < 0) {
    throw new Error('daysBefore cannot be negative');
  }

  const scheduled = new Date(nextRenewalDate);
  scheduled.setUTCDate(scheduled.getUTCDate() - daysBefore);
  scheduled.setUTCHours(9, 0, 0, 0);
  return scheduled;
}

export function buildRenewalReminderMessage(
  providerName: string,
  amount: number,
  currency: string,
  daysUntilRenewal: number,
): string {
  const formatted =
    currency === 'TRY'
      ? `₺${Math.round(amount).toLocaleString('tr-TR')}`
      : `${amount} ${currency}`;

  if (daysUntilRenewal <= 0) {
    return `${providerName} bugün ${formatted} için yenileniyor.`;
  }

  return `${providerName} ${daysUntilRenewal} gün sonra ${formatted} için yenilenecek.`;
}
