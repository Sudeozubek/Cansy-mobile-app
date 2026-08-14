import { describe, expect, it, beforeEach } from '@jest/globals';
import {
  consumeExternalBrowserSession,
  markExternalBrowserSession,
  peekExternalBrowserSession,
  resetExternalBrowserSessionForTests,
} from '../lib/external-browser-session';

describe('external-browser-session', () => {
  beforeEach(() => {
    resetExternalBrowserSessionForTests();
  });

  it('tracks and consumes external browser sessions', () => {
    expect(peekExternalBrowserSession()).toBe(false);

    markExternalBrowserSession();
    expect(peekExternalBrowserSession()).toBe(true);
    expect(consumeExternalBrowserSession()).toBe(true);
    expect(peekExternalBrowserSession()).toBe(false);
    expect(consumeExternalBrowserSession()).toBe(false);
  });
});
