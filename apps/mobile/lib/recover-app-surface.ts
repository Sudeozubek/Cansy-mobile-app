import * as SplashScreen from 'expo-splash-screen';
import { InteractionManager } from 'react-native';

/**
 * Covers the blank RCT surface Expo Go sometimes shows after returning from
 * system Safari, then yields once layout has had time to repaint.
 */
export async function recoverAppSurfaceAfterExternalBrowser(): Promise<void> {
  try {
    await SplashScreen.preventAutoHideAsync();
  } catch {
    // already prevented or unavailable
  }

  await new Promise<void>((resolve) => {
    InteractionManager.runAfterInteractions(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTimeout(resolve, 80);
        });
      });
    });
  });

  try {
    await SplashScreen.hideAsync();
  } catch {
    // ignore
  }
}
