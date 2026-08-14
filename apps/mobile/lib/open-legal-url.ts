import { Linking } from 'react-native';
import { getPrivacyPolicyUrl, getSupportEmail } from '@/lib/config';

export async function openPrivacyPolicy(): Promise<boolean> {
  const url = getPrivacyPolicyUrl();
  if (!url) {
    return false;
  }

  await Linking.openURL(url);
  return true;
}

export async function openSupportEmail(): Promise<void> {
  const email = getSupportEmail();
  await Linking.openURL(`mailto:${email}`);
}
