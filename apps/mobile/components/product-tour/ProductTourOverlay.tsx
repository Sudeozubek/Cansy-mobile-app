import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GhostButton, PrimaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import {
  buildDimmingRects,
  computeTooltipTop,
  pickTooltipPlacement,
  TOOLTIP_ESTIMATED_HEIGHT,
} from '@/lib/product-tour/geometry';
import { expandRectForTourStep, adjustSpotlightForTourStep } from '@/lib/product-tour/spotlight';
import { getNextTourStep, isLastTourStep } from '@/lib/product-tour/logic';
import { getTourStepContent } from '@/lib/product-tour/step-content';
import { TOUR_STEP_IDS, type LayoutRect, type SpotlightRect } from '@/lib/product-tour/types';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useThemedStyles } from '@/lib/use-theme';
import {
  trackProductTourBack,
  trackProductTourCompleted,
  trackProductTourSkipped,
  trackProductTourStepViewed,
} from '@/lib/analytics-events';

type ProductTourOverlayProps = {
  visible: boolean;
  targetReady: boolean;
  step: number;
  measureTarget: () => Promise<LayoutRect | null>;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
};

export function ProductTourOverlay({
  visible,
  targetReady,
  step,
  measureTarget,
  onNext,
  onBack,
  onSkip,
}: ProductTourOverlayProps) {
  const { t } = useTranslation();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [spotlight, setSpotlight] = useState<SpotlightRect | null>(null);
  const stepId = TOUR_STEP_IDS[step];
  const content = stepId ? getTourStepContent(stepId, t) : null;
  const isLast = isLastTourStep(step);
  const canGoBack = step > 0;

  const styles = useThemedStyles((c) => ({
    skip: {
      position: 'absolute',
      top: insets.top + 8,
      right: 20,
      zIndex: 4,
      paddingVertical: 8,
      paddingHorizontal: 4,
    },
    skipText: {
      fontSize: typography.body.fontSize,
      color: c.lavenderSoft,
      fontWeight: '600',
    },
    dim: {
      position: 'absolute',
      backgroundColor: 'rgba(15, 23, 42, 0.68)',
    },
    ring: {
      position: 'absolute',
      borderWidth: 2,
      borderColor: c.lavender,
      backgroundColor: 'transparent',
    },
    tooltip: {
      position: 'absolute',
      left: 20,
      right: 20,
      zIndex: 3,
    },
    stepLabel: {
      fontSize: typography.label.fontSize,
      letterSpacing: typography.label.letterSpacing,
      textTransform: 'uppercase',
      color: c.inkTertiary,
      marginBottom: 8,
    },
    title: {
      fontSize: typography.h2.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      marginBottom: 8,
    },
    body: {
      fontSize: typography.body.fontSize,
      lineHeight: typography.body.lineHeight,
      color: c.inkSecondary,
      marginBottom: 20,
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
  }));

  const remeasure = useCallback(async () => {
    const rect = await measureTarget();
    if (!rect || !stepId) {
      setSpotlight(null);
      return;
    }
    setSpotlight(adjustSpotlightForTourStep(stepId, expandRectForTourStep(stepId, rect), screenWidth));
  }, [measureTarget, screenWidth, stepId]);

  useEffect(() => {
    if (!visible || !stepId) {
      return;
    }
    if (!targetReady) {
      setSpotlight(null);
      return;
    }

    trackProductTourStepViewed({ step, stepId });
    let cancelled = false;

    const run = async () => {
      await remeasure();
      if (cancelled) {
        return;
      }
      if (stepId === 'hero' || stepId === 'upcoming' || stepId === 'savings') {
        await new Promise((resolve) => setTimeout(resolve, 80));
        if (!cancelled) {
          await remeasure();
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [remeasure, step, stepId, targetReady, visible]);

  const dimRects = useMemo(() => {
    if (!spotlight) {
      return buildDimmingRects(screenWidth, screenHeight, {
        x: screenWidth / 2 - 1,
        y: screenHeight / 2 - 1,
        width: 2,
        height: 2,
        borderRadius: 8,
      });
    }
    return buildDimmingRects(screenWidth, screenHeight, spotlight);
  }, [screenHeight, screenWidth, spotlight]);

  const tooltipPlacement = spotlight
    ? pickTooltipPlacement(spotlight, screenHeight)
    : 'below';
  const tooltipTop = spotlight
    ? computeTooltipTop(spotlight, tooltipPlacement, TOOLTIP_ESTIMATED_HEIGHT, screenHeight)
    : screenHeight * 0.35;

  if (!visible || !content) {
    return null;
  }

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onSkip}>
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {dimRects.map((rect, index) => (
          <View
            key={index}
            pointerEvents="auto"
            style={[
              styles.dim,
              {
                left: rect.x,
                top: rect.y,
                width: rect.width,
                height: rect.height,
              },
            ]}
          />
        ))}

        {spotlight ? (
          <>
            <Pressable
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              onPress={() => undefined}
              style={{
                position: 'absolute',
                left: spotlight.x,
                top: spotlight.y,
                width: spotlight.width,
                height: spotlight.height,
                zIndex: 2,
              }}
            />
            <View
              pointerEvents="none"
              style={[
                styles.ring,
                {
                  left: spotlight.x,
                  top: spotlight.y,
                  width: spotlight.width,
                  height: spotlight.height,
                  borderRadius: spotlight.borderRadius,
                },
              ]}
            />
          </>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.productTour.skip}
          onPress={() => {
            trackProductTourSkipped({ step, stepId: stepId ?? 'hero' });
            onSkip();
          }}
          style={styles.skip}
        >
          <Text style={styles.skipText}>{t.productTour.skip}</Text>
        </Pressable>

        <GlassCard contentPadding={20} style={[styles.tooltip, { top: tooltipTop }]}>
          <Text style={styles.stepLabel}>
            {t.productTour.stepCounter
              .replace('{current}', String(step + 1))
              .replace('{total}', String(TOUR_STEP_IDS.length))}
          </Text>
          <Text style={styles.title}>{content.title}</Text>
          <Text style={styles.body}>{content.body}</Text>
          <View style={styles.actions}>
            {canGoBack ? (
              <GhostButton
                label={t.productTour.back}
                onPress={() => {
                  trackProductTourBack({ fromStep: step });
                  onBack();
                }}
                style={styles.backButton}
              />
            ) : null}
            <PrimaryButton
              label={isLast ? t.productTour.finish : t.productTour.next}
              onPress={() => {
                if (isLast) {
                  trackProductTourCompleted({ stepsViewed: step + 1 });
                }
                onNext();
              }}
              style={styles.nextButton}
            />
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
}
