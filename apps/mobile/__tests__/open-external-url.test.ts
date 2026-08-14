import { describe, expect, it, jest, beforeEach } from '@jest/globals';

jest.mock('@/lib/wait-for-ui-settle', () => ({
  waitForUiSettle: jest.fn(async () => undefined),
}));

jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(async () => ({ type: 'dismiss' })),
  dismissBrowser: jest.fn(async () => undefined),
  WebBrowserPresentationStyle: { FULL_SCREEN: 'fullScreen', OVER_FULL_SCREEN: 'overFullScreen' },
  WebBrowserResultType: { LOCKED: 'locked', DISMISS: 'dismiss' },
}));

jest.mock('react-native', () => ({
  Linking: {
    canOpenURL: jest.fn(async () => true),
    openURL: jest.fn(async () => undefined),
  },
}));

import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';
import { resetExternalBrowserSessionForTests, peekExternalBrowserSession } from '@/lib/external-browser-session';
import {
  BROWSER_PRESENT_TIMEOUT_MS,
  INSTANT_DISMISS_MS,
  normalizeCancellationBrowserUrl,
  openCancellationUrl,
  openExternalUrl,
} from '../lib/open-external-url';

describe('normalizeCancellationBrowserUrl', () => {
  it('rewrites legacy ChatGPT hash URLs for in-app Safari', () => {
    expect(normalizeCancellationBrowserUrl('https://chat.openai.com/#settings/Account')).toBe(
      'https://chatgpt.com/#settings/Account',
    );
  });
});

describe('openExternalUrl', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetExternalBrowserSessionForTests();
    jest.mocked(WebBrowser.openBrowserAsync).mockImplementation(async () => ({
      type: WebBrowser.WebBrowserResultType.DISMISS,
    }));
    jest.mocked(Linking.canOpenURL).mockResolvedValue(true);
  });

  it('uses in-app browser when the user spends time in it', async () => {
    jest.mocked(WebBrowser.openBrowserAsync).mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(
            () => resolve({ type: WebBrowser.WebBrowserResultType.DISMISS }),
            INSTANT_DISMISS_MS + 50,
          );
        }),
    );

    const result = await openExternalUrl('https://chat.openai.com/cancel');

    expect(result).toBe('in_app_browser');
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalled();
    expect(Linking.openURL).not.toHaveBeenCalled();
  });

  it('falls back to system link when browser is locked', async () => {
    jest.mocked(WebBrowser.openBrowserAsync).mockResolvedValueOnce({
      type: WebBrowser.WebBrowserResultType.LOCKED,
    });

    const result = await openExternalUrl('https://example.com/cancel');

    expect(result).toBe('system_link');
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com/cancel');
  });

  it('falls back to system link on instant dismiss', async () => {
    jest.mocked(WebBrowser.openBrowserAsync).mockResolvedValueOnce({
      type: WebBrowser.WebBrowserResultType.DISMISS,
    });

    const result = await openExternalUrl('https://example.com/cancel');

    expect(result).toBe('system_link');
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com/cancel');
  });

  it('falls back to system link when browser times out', async () => {
    jest.mocked(WebBrowser.openBrowserAsync).mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(
            () => resolve({ type: WebBrowser.WebBrowserResultType.DISMISS }),
            BROWSER_PRESENT_TIMEOUT_MS + 100,
          );
        }),
    );

    const result = await openExternalUrl('https://example.com/cancel');

    expect(result).toBe('system_link');
    expect(WebBrowser.dismissBrowser).toHaveBeenCalled();
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com/cancel');
  });
});

describe('openCancellationUrl', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetExternalBrowserSessionForTests();
    jest.mocked(WebBrowser.openBrowserAsync).mockResolvedValue({
      type: WebBrowser.WebBrowserResultType.DISMISS,
    });
    jest.mocked(Linking.canOpenURL).mockResolvedValue(true);
  });

  it('treats user dismissal as success without a timeout', async () => {
    const result = await openCancellationUrl('https://netflix.com/cancelplan');

    expect(result).toBe('in_app_browser');
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledTimes(1);
    expect(Linking.openURL).not.toHaveBeenCalled();
  });

  it('prepares host UI before presenting the browser', async () => {
    const prepareHost = jest.fn(async () => undefined);

    await openCancellationUrl('https://example.com/cancel', { prepareHost });

    expect(prepareHost).toHaveBeenCalledTimes(1);
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalled();
  });

  it('retries once after locked then succeeds', async () => {
    jest
      .mocked(WebBrowser.openBrowserAsync)
      .mockResolvedValueOnce({ type: WebBrowser.WebBrowserResultType.LOCKED })
      .mockResolvedValueOnce({ type: WebBrowser.WebBrowserResultType.DISMISS });

    const result = await openCancellationUrl('https://example.com/cancel');

    expect(result).toBe('in_app_browser');
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledTimes(2);
  });

  it('marks external session when system link is used', async () => {
    jest.mocked(WebBrowser.openBrowserAsync).mockResolvedValue({
      type: WebBrowser.WebBrowserResultType.LOCKED,
    });

    const result = await openCancellationUrl('https://example.com/cancel');

    expect(result).toBe('system_link');
    expect(peekExternalBrowserSession()).toBe(true);
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com/cancel');
  });
});
