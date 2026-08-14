import { describe, expect, it } from 'vitest';
import {
  registerPushTokenBodySchema,
  updateReminderSettingsBodySchema,
  updateSubscriptionReminderBodySchema,
} from './reminders.js';

describe('registerPushTokenBodySchema', () => {
  it('accepts valid push token payload', () => {
    const result = registerPushTokenBodySchema.safeParse({
      expoPushToken: 'ExponentPushToken[abc]',
      platform: 'ios',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty token', () => {
    const result = registerPushTokenBodySchema.safeParse({
      expoPushToken: '',
      platform: 'android',
    });
    expect(result.success).toBe(false);
  });
});

describe('updateReminderSettingsBodySchema', () => {
  it('accepts allowed reminder lead times', () => {
    for (const days of [1, 3, 7, 14]) {
      const result = updateReminderSettingsBodySchema.safeParse({
        defaultReminderDaysBefore: days,
      });
      expect(result.success).toBe(true);
    }
  });

  it('rejects unsupported lead time', () => {
    const result = updateReminderSettingsBodySchema.safeParse({
      defaultReminderDaysBefore: 5,
    });
    expect(result.success).toBe(false);
  });
});

describe('updateSubscriptionReminderBodySchema', () => {
  it('accepts enabled reminder with valid days', () => {
    const result = updateSubscriptionReminderBodySchema.safeParse({
      daysBefore: 3,
      enabled: true,
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid days when disabling', () => {
    const result = updateSubscriptionReminderBodySchema.safeParse({
      daysBefore: 2,
      enabled: false,
    });
    expect(result.success).toBe(false);
  });
});
