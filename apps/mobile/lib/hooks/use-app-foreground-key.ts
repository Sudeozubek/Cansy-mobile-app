import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Bumps a key when the app returns to foreground so screens can remount
 * native-heavy views (BlurView, gradients) that fail to repaint after Safari.
 */
export function useAppForegroundKey(enabled: boolean): number {
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setKey((current) => current + 1);
      }
    });

    return () => subscription.remove();
  }, [enabled]);

  return key;
}
