import type { TranslationKey } from '@/lib/i18n';
import type { TourStepId } from './types';

export type TourStepContent = {
  title: string;
  body: string;
};

export function getTourStepContent(
  stepId: TourStepId,
  t: TranslationKey,
): TourStepContent {
  switch (stepId) {
    case 'hero':
      return {
        title: t.productTour.steps.heroTitle,
        body: t.productTour.steps.heroBody,
      };
    case 'score':
      return {
        title: t.productTour.steps.scoreTitle,
        body: t.productTour.steps.scoreBody,
      };
    case 'upcoming':
      return {
        title: t.productTour.steps.upcomingTitle,
        body: t.productTour.steps.upcomingBody,
      };
    case 'savings':
      return {
        title: t.productTour.steps.savingsTitle,
        body: t.productTour.steps.savingsBody,
      };
    case 'tab-add':
      return {
        title: t.productTour.steps.addTitle,
        body: t.productTour.steps.addBody,
      };
    case 'tab-subscriptions':
      return {
        title: t.productTour.steps.subscriptionsTitle,
        body: t.productTour.steps.subscriptionsBody,
      };
    case 'tab-savings':
      return {
        title: t.productTour.steps.tabSavingsTitle,
        body: t.productTour.steps.tabSavingsBody,
      };
    case 'tab-settings':
      return {
        title: t.productTour.steps.tabSettingsTitle,
        body: t.productTour.steps.tabSettingsBody,
      };
  }
}
