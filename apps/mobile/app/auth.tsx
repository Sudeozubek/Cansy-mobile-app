import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { PasswordStrengthMeter } from '@/components/PasswordStrengthMeter';
import { PrimaryButton } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { sanitizePersonNameInput } from '@cansy/validation';
import { resolveAuthErrorMessage, validateAuthForm } from '@/lib/auth-errors';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useAuthStore } from '@/store/auth-store';
import { useThemedStyles } from '@/lib/use-theme';

type AuthMode = 'login' | 'register';

export default function AuthScreen() {
  const { t } = useTranslation();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const resetOnboarding = useAuthStore((s) => s.resetOnboarding);
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const styles = useThemedStyles((c) => ({
    container: {
      flex: 1,
      padding: 24,
      justifyContent: 'center',
    },
    wordmark: {
      fontSize: 36,
      fontWeight: '600',
      color: c.inkNavy,
      marginBottom: 24,
      textAlign: 'center',
    },
    tabs: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 24,
      marginBottom: 16,
    },
    tabButton: { paddingVertical: 8 },
    tabLabel: {
      fontSize: typography.body.fontSize,
      color: c.inkTertiary,
      fontWeight: '500',
    },
    tabLabelActive: { color: c.indigo },
    formError: {
      marginBottom: 12,
      fontSize: typography.caption.fontSize,
      color: c.danger,
      lineHeight: 18,
    },
    trust: {
      marginTop: 16,
      textAlign: 'center',
      color: c.inkSecondary,
      fontSize: typography.caption.fontSize,
    },
    devLink: { marginTop: 20, alignSelf: 'center', padding: 8 },
    devLinkText: {
      fontSize: typography.caption.fontSize,
      color: c.indigo,
      textDecorationLine: 'underline',
    },
  }));

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setFormError(null);
  };

  const handleSubmit = async () => {
    const validationError = validateAuthForm(
      mode,
      email,
      password,
      mode === 'register' ? { firstName, lastName } : undefined,
    );
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setLoading(true);
    setFormError(null);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(email.trim(), password, firstName.trim(), lastName.trim());
      }
      router.replace('/(tabs)/home');
    } catch (error) {
      setFormError(resolveAuthErrorMessage(error, t.auth.errorGeneric));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AtmosphereBackground style={styles.container}>
      <Text style={styles.wordmark}>{t.common.appName}</Text>

      <View style={styles.tabs}>
        {(['login', 'register'] as const).map((tab) => (
          <Pressable key={tab} onPress={() => switchMode(tab)} style={styles.tabButton}>
            <Text style={[styles.tabLabel, mode === tab && styles.tabLabelActive]}>
              {tab === 'login' ? t.auth.loginTab : t.auth.registerTab}
            </Text>
          </Pressable>
        ))}
      </View>

      <GlassCard>
        {mode === 'register' ? (
          <>
            <TextField
              label={t.auth.firstName}
              value={firstName}
              onChangeText={(value) => {
                setFirstName(sanitizePersonNameInput(value));
                setFormError(null);
              }}
              autoComplete="given-name"
            />
            <TextField
              label={t.auth.lastName}
              value={lastName}
              onChangeText={(value) => {
                setLastName(sanitizePersonNameInput(value));
                setFormError(null);
              }}
              autoComplete="family-name"
            />
          </>
        ) : null}
        <TextField
          label={t.auth.email}
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setFormError(null);
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />
        <TextField
          label={t.auth.password}
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setFormError(null);
          }}
          secureTextEntry
          autoComplete={mode === 'login' ? 'password' : 'new-password'}
        />
        {mode === 'register' ? <PasswordStrengthMeter password={password} /> : null}
        {formError ? <Text style={styles.formError}>{formError}</Text> : null}
        <PrimaryButton
          label={mode === 'login' ? t.auth.login : t.auth.register}
          onPress={() => void handleSubmit()}
          loading={loading}
          style={{ width: '100%' }}
        />
      </GlassCard>

      <Text style={styles.trust}>{t.auth.trustLine}</Text>

      {__DEV__ ? (
        <Pressable
          onPress={() => {
            void resetOnboarding().then(() => router.replace('/onboarding'));
          }}
          style={styles.devLink}
        >
          <Text style={styles.devLinkText}>{t.auth.replayOnboarding}</Text>
        </Pressable>
      ) : null}
    </AtmosphereBackground>
  );
}
