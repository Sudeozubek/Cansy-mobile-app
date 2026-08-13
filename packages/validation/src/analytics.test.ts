import { describe, expect, it } from 'vitest';
import { analyticsEventsBodySchema } from './analytics.js';

describe('analyticsEventsBodySchema', () => {
  it('accepts a screen_view batch', () => {
    const result = analyticsEventsBodySchema.parse({
      sessionId: 'sess_abc123',
      platform: 'ios',
      appVersion: '0.1.0',
      events: [
        {
          event: 'screen_view',
          screen: '/(tabs)/home',
          occurredAt: '2026-08-13T12:00:00.000Z',
        },
      ],
    });

    expect(result.events).toHaveLength(1);
  });

  it('rejects invalid event names', () => {
    expect(() =>
      analyticsEventsBodySchema.parse({
        events: [{ event: 'ScreenView' }],
      }),
    ).toThrow();
  });

  it('rejects empty batches', () => {
    expect(() =>
      analyticsEventsBodySchema.parse({
        events: [],
      }),
    ).toThrow();
  });
});
