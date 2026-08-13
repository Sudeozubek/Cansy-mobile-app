import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { ApiClientError } from '@/lib/api-client';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { PrimaryButton } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { t } from '@/lib/i18n';
import { colors, typography } from '@/lib/theme';
import { useAuthStore } from '@/store/auth-store';

type AuthMode = 'login' | 'register';

export default function AuthScreen() {
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const resetOnboarding = useAuthStore((s) => s.resetOnboarding);
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(email.trim(), password, displayName.trim() || undefined);
      }
      router.replace('/(tabs)/home');
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : 'Bir hata oluştu. Lütfen tekrar dene.';
      Alert.alert('Cansy', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AtmosphereBackground style={styles.container}>
      <Text style={styles.wordmark}>{t.common.appName}</Text>

      <View style={styles.tabs}>
        {(['login', 'register'] as const).map((tab) => (
          <Pressable key={tab} onPress={() => setMode(tab)} style={styles.tabButton}>
            <Text style={[styles.tabLabel, mode === tab && styles.tabLabelActive]}>
              {tab === 'login' ? t.auth.loginTab : t.auth.registerTab}
            </Text>
          </Pressable>
        ))}
      </View>

      <GlassCard>
        {mode === 'register' ? (
          <TextField
            label={t.auth.displayName}
            value={displayName}
            onChangeText={setDisplayName}
            autoComplete="name"
          />
        ) : null}
        <TextField
          label={t.auth.email}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoComplete="email"
        />
        <TextField
          label={t.auth.password}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete={mode === 'login' ? 'password' : 'new-password'}
        />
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
          <Text style={styles.devLinkText}>Onboarding'i tekrar göster</Text>
        </Pressable>
      ) : null}
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  wordmark: {
    fontSize: 36,
    fontWeight: '600',
    color: colors.light.inkNavy,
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
    color: colors.light.inkTertiary,
    fontWeight: '500',
  },
  tabLabelActive: { color: colors.light.indigo },
  trust: {
    marginTop: 16,
    textAlign: 'center',
    color: colors.light.inkSecondary,
    fontSize: typography.caption.fontSize,
  },
  devLink: { marginTop: 20, alignSelf: 'center', padding: 8 },
  devLinkText: {
    fontSize: typography.caption.fontSize,
    color: colors.light.indigo,
    textDecorationLine: 'underline',
  },
});
