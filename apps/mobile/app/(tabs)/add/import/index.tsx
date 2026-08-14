import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { ApiClientError } from '@/lib/api-client';
import {
  trackImportFailed,
  trackImportFailedFromError,
  trackImportStarted,
  type ImportSource,
} from '@/lib/analytics-events';
import { showAppAlert } from '@/lib/app-alert';
import { useUploadImageImport, useUploadPdfImport } from '@/lib/hooks/use-import';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useBottomTabInset, useTheme, useThemedStyles } from '@/lib/use-theme';

export default function ImportCenterScreen() {
  const { t } = useTranslation();
  const uploadPdf = useUploadPdfImport();
  const uploadImage = useUploadImageImport();
  const [busy, setBusy] = useState(false);
  const bottomInset = useBottomTabInset();
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1, padding: 20 },
    banner: {
      marginBottom: 20,
      backgroundColor: c.warningSoft,
      borderColor: 'rgba(245,158,11,0.15)',
    },
    bannerTitle: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      marginBottom: 6,
    },
    bannerBody: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      lineHeight: 18,
    },
    option: { marginBottom: 12 },
    optionTitle: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    optionHint: {
      marginTop: 6,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
    loading: { marginTop: 40, alignItems: 'center', gap: 12 },
    loadingText: { color: c.inkSecondary },
  }));

  const handleError = (error: unknown, source: ImportSource) => {
    if (__DEV__) {
      console.error('[import]', error);
    }

    let message: string = t.import.error;
    if (error instanceof ApiClientError) {
      message = error.message;
      if (error.status === 401) {
        trackImportFailedFromError({ stage: 'upload', source }, error);
        showAppAlert(t.errors.sessionExpired, {
          buttonLabel: t.common.ok,
          onPress: () => router.replace('/auth'),
        });
        return;
      }
    } else if (error instanceof Error && error.message) {
      message = error.message;
    }

    trackImportFailedFromError({ stage: 'upload', source }, error);
    showAppAlert(message);
  };

  const handlePdf = async () => {
    const source: ImportSource = 'pdf';

    try {
      setBusy(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'com.adobe.pdf'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];
      trackImportStarted({ source });
      const job = await uploadPdf.mutateAsync({
        uri: asset.uri,
        name: asset.name ?? 'import.pdf',
        type: asset.mimeType ?? 'application/pdf',
      });
      router.push({
        pathname: '/(tabs)/add/import/review/[jobId]',
        params: { jobId: job.id, source },
      });
    } catch (error) {
      handleError(error, source);
    } finally {
      setBusy(false);
    }
  };

  const handleImage = async () => {
    const source: ImportSource = 'image';

    try {
      setBusy(true);
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        trackImportFailed({
          stage: 'permission',
          source,
          errorCode: 'permission_denied',
        });
        showAppAlert(t.import.permissionDenied);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.6,
      });
      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];
      trackImportStarted({ source });
      const job = await uploadImage.mutateAsync({
        uri: asset.uri,
        name: asset.fileName ?? 'import.jpg',
        type: asset.mimeType ?? 'image/jpeg',
      });
      router.push({
        pathname: '/(tabs)/add/import/review/[jobId]',
        params: { jobId: job.id, source },
      });
    } catch (error) {
      handleError(error, source);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScreenHeader onBack={() => router.push('/(tabs)/add')} />
        <ScreenTitle subtitle={t.import.subtitle}>{t.import.title}</ScreenTitle>

        <GlassCard style={styles.banner}>
          <Text style={styles.bannerTitle}>{t.import.aiBannerTitle}</Text>
          <Text style={styles.bannerBody}>{t.import.aiBannerBody}</Text>
        </GlassCard>

        {busy ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.indigo} size="large" />
            <Text style={styles.loadingText}>{t.import.processing}</Text>
          </View>
        ) : (
          <>
            <Pressable onPress={() => void handlePdf()}>
              <GlassCard style={styles.option}>
                <Text style={styles.optionTitle}>{t.import.pdf}</Text>
                <Text style={styles.optionHint}>
                  {t.import.pdfHint}
                  {__DEV__ ? `\n${t.import.simulatorTip}` : ''}
                </Text>
              </GlassCard>
            </Pressable>

            <Pressable onPress={() => void handleImage()}>
              <GlassCard style={styles.option}>
                <Text style={styles.optionTitle}>{t.import.image}</Text>
                <Text style={styles.optionHint}>{t.import.imageHint}</Text>
              </GlassCard>
            </Pressable>
          </>
        )}
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
