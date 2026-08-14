import { Alert } from 'react-native';
import { getT } from '@/lib/i18n';

type AppAlertOptions = {
  title?: string;
  buttonLabel?: string;
  onPress?: () => void;
};

export function showAppAlert(message: string, options?: AppAlertOptions): void {
  const t = getT();
  const title = options?.title ?? t.common.brandName;

  if (options?.onPress) {
    Alert.alert(title, message, [
      { text: options.buttonLabel ?? t.common.continue, onPress: options.onPress },
    ]);
    return;
  }

  Alert.alert(title, message);
}
