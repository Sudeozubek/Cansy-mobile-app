import { InteractionManager } from 'react-native';

/** Wait for RN layout/animations to finish before presenting another native layer. */
export function waitForUiSettle(delayMs = 350): Promise<void> {
  return new Promise((resolve) => {
    InteractionManager.runAfterInteractions(() => {
      requestAnimationFrame(() => {
        setTimeout(resolve, delayMs);
      });
    });
  });
}
