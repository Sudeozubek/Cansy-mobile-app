import { describe, expect, it, jest, beforeEach } from '@jest/globals';

jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(async () => ({ type: 'dismiss' })),
  WebBrowserPresentationStyle: { PAGE_SHEET: 'pageSheet' },
}));

jest.mock('react-native', () => ({
  Linking: {
    canOpenURL: jest.fn(async () => true),
    openURL: jest.fn(async () => undefined),
  },
}));

import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';
import { openExternalUrl } from '../lib/open-external-url';

describe('openExternalUrl', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('uses in-app browser first', async () => {
    const result = await openExternalUrl('https://chat.openai.com/cancel');

    expect(result).toBe('in_app_browser');
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalled();
    expect(Linking.openURL).not.toHaveBeenCalled();
  });

  it('falls back to system link when browser fails', async () => {
    jest.mocked(WebBrowser.openBrowserAsync).mockRejectedValueOnce(new Error('fail'));

    const result = await openExternalUrl('https://example.com/cancel');

    expect(result).toBe('system_link');
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com/cancel');
  });
});
