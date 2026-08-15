import { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductTourDimMask } from '@/components/product-tour/ProductTourDimMask';
import { ProductTourSpotlightRing } from '@/components/product-tour/ProductTourSpotlightRing';
import { ProductTourTooltipCard } from '@/components/product-tour/ProductTourTooltipCard';
import {
  computeTooltipTop,
  pickTooltipPlacement,
  TOOLTIP_ESTIMATED_HEIGHT,
} from '@/lib/product-tour/geometry';
import { expandRectForTourStep, adjustSpotlightForTourStep } from '@/lib/product-tour/spotlight';
import { isLastTourStep } from '@/lib/product-tour/logic';
import { getTourStepContent } from '@/lib/product-tour/step-content';
import { TOUR_STEP_IDS, type LayoutRect, type SpotlightRect } from '@/lib/product-tour/types';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';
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
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [spotlight, setSpotlight] = useState<SpotlightRect | null>(null);
  const stepId = TOUR_STEP_IDS[step];
  const content = stepId ? getTourStepContent(stepId, t) : null;
  const isLast = isLastTourStep(step);
  const canGoBack = step > 0;

  const styles = useThemedStyles((c, colorScheme) => {
    const dark = colorScheme === 'dark';

    return {
      dim: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: dark ? c.overlayScrim : 'rgba(15, 23, 42, 0.5)',
      },
      skip: {
        position: 'absolute',
        top: insets.top + 8,
        right: 20,
        zIndex: 4,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: dark ? 'rgba(15, 23, 42, 0.35)' : 'rgba(255, 255, 255, 0.9)',
        borderWidth: 1,
        borderColor: dark ? 'rgba(165, 180, 252, 0.2)' : c.borderGlass,
      },
      skipText: {
        fontSize: typography.body.fontSize,
        color: dark ? c.lavenderSoft : c.indigo,
        fontWeight: '600',
      },
      tooltip: {
        position: 'absolute',
        left: 20,
        right: 20,
        zIndex: 3,
      },
    };
  });

  const scrimColor = isDark ? colors.overlayScrim : 'rgba(15, 23, 42, 0.5)';
  const ringColor = isDark ? colors.lavender : colors.indigo;
  const glowColor = isDark ? colors.lavender : colors.indigo;
  const glowOpacity = isDark ? 0.45 : 0.32;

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
        {spotlight ? (
          <ProductTourDimMask
            width={screenWidth}
            height={screenHeight}
            scrimColor={scrimColor}
            hole={spotlight}
          />
        ) : (
          <View pointerEvents="auto" style={styles.dim} />
        )}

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
            <ProductTourSpotlightRing
              width={screenWidth}
              height={screenHeight}
              hole={spotlight}
              ringColor={ringColor}
              glowColor={glowColor}
              glowOpacity={glowOpacity}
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

        <ProductTourTooltipCard
          style={[styles.tooltip, { top: tooltipTop }]}
          step={step}
          totalSteps={TOUR_STEP_IDS.length}
          stepLabel={t.productTour.stepCounter
            .replace('{current}', String(step + 1))
            .replace('{total}', String(TOUR_STEP_IDS.length))}
          title={content.title}
          body={content.body}
          canGoBack={canGoBack}
          isLast={isLast}
          backLabel={t.productTour.back}
          nextLabel={t.productTour.next}
          finishLabel={t.productTour.finish}
          onBack={() => {
            trackProductTourBack({ fromStep: step });
            onBack();
          }}
          onNext={() => {
            if (isLast) {
              trackProductTourCompleted({ stepsViewed: step + 1 });
            }
            onNext();
          }}
        />
      </View>
    </Modal>
  );
}
