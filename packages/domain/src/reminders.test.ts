import { describe, expect, it } from 'vitest';
import {
  buildRenewalReminderMessage,
  calculateReminderScheduledFor,
  isReminderDaysBefore,
} from './reminders.js';

describe('calculateReminderScheduledFor', () => {
  it('subtracts days and sets 09:00 UTC', () => {
    const renewal = new Date('2026-08-20T12:00:00.000Z');
    const scheduled = calculateReminderScheduledFor(renewal, 3);
    expect(scheduled.toISOString()).toBe('2026-08-17T09:00:00.000Z');
  });
});

describe('buildRenewalReminderMessage', () => {
  it('formats Turkish copy for upcoming renewal', () => {
    expect(buildRenewalReminderMessage('Spotify', 99, 'TRY', 3)).toBe(
      'Spotify 3 gün sonra ₺99 için yenilenecek.',
    );
  });

  it('formats same-day renewal', () => {
    expect(buildRenewalReminderMessage('Netflix', 299, 'TRY', 0)).toBe(
      'Netflix bugün ₺299 için yenileniyor.',
    );
  });
});

describe('isReminderDaysBefore', () => {
  it('accepts MVP options only', () => {
    expect(isReminderDaysBefore(3)).toBe(true);
    expect(isReminderDaysBefore(5)).toBe(false);
  });
});
