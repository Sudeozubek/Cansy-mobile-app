import { useCallback, useEffect, useRef, useState } from 'react';
import { shouldAutoStartTour, shouldShowResumePrompt } from '@/lib/product-tour/logic';
import { shouldScrollForTourStep } from '@/lib/product-tour/scroll';
import { TOUR_STEP_IDS } from '@/lib/product-tour/types';
import {
  trackProductTourResumed,
  trackProductTourRestarted,
  trackProductTourStarted,
} from '@/lib/analytics-events';
import { useTourTargets } from '@/components/product-tour/TourTargetContext';
import { ProductTourOverlay } from '@/components/product-tour/ProductTourOverlay';
import { ProductTourResumeSheet } from '@/components/product-tour/ProductTourResumeSheet';
import { useProductTourStore } from '@/store/product-tour-store';

const AUTO_START_DELAY_MS = 600;

export function ProductTourController() {
  const status = useProductTourStore((s) => s.status);
  const step = useProductTourStore((s) => s.step);
  const eligible = useProductTourStore((s) => s.eligible);
  const userId = useProductTourStore((s) => s.userId);
  const updatedAt = useProductTourStore((s) => s.updatedAt);
  const isHydrated = useProductTourStore((s) => s.isHydrated);
  const isHomeReady = useProductTourStore((s) => s.isHomeReady);
  const isOverlayVisible = useProductTourStore((s) => s.isOverlayVisible);
  const isResumeSheetVisible = useProductTourStore((s) => s.isResumeSheetVisible);
  const startTour = useProductTourStore((s) => s.startTour);
  const continueTour = useProductTourStore((s) => s.continueTour);
  const restartTour = useProductTourStore((s) => s.restartTour);
  const nextStep = useProductTourStore((s) => s.nextStep);
  const previousStep = useProductTourStore((s) => s.previousStep);
  const skipTour = useProductTourStore((s) => s.skipTour);
  const completeTour = useProductTourStore((s) => s.completeTour);
  const showResumeSheet = useProductTourStore((s) => s.showResumeSheet);
  const openOverlay = useProductTourStore((s) => s.openOverlay);

  const { measureTarget, scrollToTarget, scrollToContentOffset, resetHomeScroll } = useTourTargets();
  const hasScheduledStart = useRef(false);
  const hasShownResumePrompt = useRef(false);
  const [targetReady, setTargetReady] = useState(false);

  const ready = isHomeReady;

  const prepareStep = useCallback(
    async (nextStepIndex: number) => {
      const stepId = TOUR_STEP_IDS[nextStepIndex];
      if (!stepId) {
        setTargetReady(true);
        return;
      }

      setTargetReady(false);

      if (nextStepIndex === 0) {
        await resetHomeScroll();
      }

      if (stepId === 'savings') {
        await scrollToContentOffset('savings');
        setTargetReady(true);
        return;
      }

      if (shouldScrollForTourStep(stepId)) {
        await scrollToTarget(stepId);
      }

      setTargetReady(true);
    },
    [resetHomeScroll, scrollToContentOffset, scrollToTarget],
  );

  useEffect(() => {
    if (!ready || !isHydrated || !eligible) {
      return;
    }

    const tourState = { userId, status, step, eligible, updatedAt };

    if (shouldAutoStartTour(tourState) && !hasScheduledStart.current) {
      hasScheduledStart.current = true;
      const timer = setTimeout(() => {
        trackProductTourStarted({ method: 'auto' });
        void startTour();
      }, AUTO_START_DELAY_MS);
      return () => clearTimeout(timer);
    }

    if (shouldShowResumePrompt(tourState) && !hasShownResumePrompt.current) {
      hasShownResumePrompt.current = true;
      showResumeSheet();
      return;
    }

    if (
      status === 'in_progress' &&
      step === 0 &&
      !isOverlayVisible &&
      !isResumeSheetVisible &&
      !shouldAutoStartTour(tourState)
    ) {
      openOverlay();
    }
  }, [
    eligible,
    isHydrated,
    isOverlayVisible,
    isResumeSheetVisible,
    openOverlay,
    prepareStep,
    ready,
    showResumeSheet,
    startTour,
    status,
    step,
    updatedAt,
    userId,
  ]);

  useEffect(() => {
    if (!isOverlayVisible || !ready) {
      return;
    }
    void prepareStep(step);
  }, [isOverlayVisible, prepareStep, ready, step]);

  const measureCurrentTarget = useCallback(async () => {
    const stepId = TOUR_STEP_IDS[step];
    if (!stepId) {
      return null;
    }
    return measureTarget(stepId);
  }, [measureTarget, step]);

  if (!eligible || status === 'completed' || status === 'skipped') {
    return null;
  }

  return (
    <>
      <ProductTourResumeSheet
        visible={isResumeSheetVisible}
        onContinue={() => {
          trackProductTourResumed({ step });
          void continueTour();
        }}
        onRestart={() => {
          trackProductTourRestarted({ fromStep: step });
          void restartTour();
        }}
      />
      <ProductTourOverlay
        visible={isOverlayVisible}
        targetReady={targetReady}
        step={step}
        measureTarget={measureCurrentTarget}
        onBack={() => void previousStep()}
        onNext={() => {
          if (step >= TOUR_STEP_IDS.length - 1) {
            void completeTour();
            return;
          }
          void nextStep();
        }}
        onSkip={() => void skipTour()}
      />
    </>
  );
}
