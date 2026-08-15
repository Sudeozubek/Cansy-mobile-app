import { BlurView } from 'expo-blur';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { GhostButton, PrimaryButton } from '@/components/ui/Button';
import { glass, radius, typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

type ProductTourTooltipCardProps = {
  step: number;
  totalSteps: number;
  stepLabel: string;
  title: string;
  body: string;
  canGoBack: boolean;
  isLast: boolean;
  backLabel: string;
  nextLabel: string;
  finishLabel: string;
  onBack: () => void;
  onNext: () => void;
  style?: StyleProp<ViewStyle>;
};

export function ProductTourTooltipCard({
  step,
  totalSteps,
  stepLabel,
  title,
  body,
  canGoBack,
  isLast,
  backLabel,
  nextLabel,
  finishLabel,
  onBack,
  onNext,
  style,
}: ProductTourTooltipCardProps) {
  const { scheme } = useTheme();
  const isDark = scheme === 'dark';
  const styles = useThemedStyles((c, colorScheme) => {
    const dark = colorScheme === 'dark';
    const glassStyle = glass[colorScheme];

    return {
      outer: {
        borderRadius: radius.xl,
        shadowColor: dark ? c.indigo : '#4F46E5',
        shadowOffset: { width: 0, height: dark ? 8 : 10 },
        shadowOpacity: dark ? 0.35 : 0.14,
        shadowRadius: dark ? 24 : 28,
        elevation: dark ? 8 : 10,
      },
      shell: {
        borderRadius: radius.xl,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: dark ? 'rgba(165,180,252,0.28)' : glassStyle.borderColor,
      },
      blur: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: radius.xl,
      },
      surface: {
        backgroundColor: dark ? 'rgba(22,30,58,0.88)' : 'rgba(255,255,255,0.96)',
        borderRadius: radius.xl,
      },
      accent: {
        height: 3,
        backgroundColor: c.indigo,
        opacity: dark ? 0.9 : 1,
      },
      innerHighlight: {
        position: 'absolute',
        top: 3,
        left: 16,
        right: 16,
        height: 1,
        backgroundColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.85)',
      },
      inner: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 18,
      },
      headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        marginBottom: 14,
      },
      stepLabel: {
        flex: 1,
        fontSize: typography.label.fontSize,
        letterSpacing: typography.label.letterSpacing,
        textTransform: 'uppercase',
        color: dark ? c.indigo : c.indigoHover,
        fontWeight: '600',
      },
      dotsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
      },
      dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: dark ? 'rgba(165,180,252,0.22)' : 'rgba(79,70,229,0.16)',
      },
      dotCompleted: {
        backgroundColor: dark ? 'rgba(165,180,252,0.55)' : 'rgba(79,70,229,0.42)',
      },
      dotActive: {
        width: 18,
        backgroundColor: c.indigo,
      },
      title: {
        fontSize: typography.h2.fontSize,
        lineHeight: typography.h2.lineHeight,
        fontWeight: '600',
        color: c.inkNavy,
        marginBottom: 8,
      },
      body: {
        fontSize: typography.body.fontSize,
        lineHeight: typography.body.lineHeight,
        color: c.inkSecondary,
      },
      divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: dark ? 'rgba(165,180,252,0.16)' : c.border,
        marginTop: 18,
        marginBottom: 16,
      },
      actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      },
      backButton: {
        minWidth: 88,
      },
      nextButton: {
        flex: 1,
      },
    };
  });

  return (
    <View style={[styles.outer, style]}>
      <View style={styles.shell}>
        <BlurView intensity={isDark ? 36 : 40} tint={scheme} style={styles.blur} />
        <View style={styles.surface}>
          <View style={styles.accent} />
          {!isDark ? <View style={styles.innerHighlight} pointerEvents="none" /> : null}
          <View style={styles.inner}>
            <View style={styles.headerRow}>
              <Text style={styles.stepLabel}>{stepLabel}</Text>
              <View style={styles.dotsRow} accessibilityRole="progressbar">
                {Array.from({ length: totalSteps }, (_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.dot,
                      index < step ? styles.dotCompleted : null,
                      index === step ? styles.dotActive : null,
                    ]}
                  />
                ))}
              </View>
            </View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.body}>{body}</Text>
            <View style={styles.divider} />
            <View style={styles.actions}>
              {canGoBack ? (
                <GhostButton label={backLabel} onPress={onBack} style={styles.backButton} />
              ) : null}
              <PrimaryButton
                label={isLast ? finishLabel : nextLabel}
                onPress={onNext}
                style={styles.nextButton}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
