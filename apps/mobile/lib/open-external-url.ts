import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';

export type ExternalOpenResult = 'in_app_browser' | 'system_link';

/**
 * Prefer in-app browser (SFSafariViewController / Chrome Custom Tabs).
 * Expo Go stays mounted — avoids white screen when returning from external Safari.
 */
export async function openExternalUrl(url: string): Promise<ExternalOpenResult> {
  try {
    await WebBrowser.openBrowserAsync(url, {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
      dismissButtonStyle: 'close',
      enableBarCollapsing: true,
      showTitle: true,
    });
    return 'in_app_browser';
  } catch {
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      throw new Error('URL_OPEN_FAILED');
    }
    await Linking.openURL(url);
    return 'system_link';
  }
}
