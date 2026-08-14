import { getInsightPeriodMonth } from '@cansy/domain';
import { useQuery } from '@tanstack/react-query';
import type { SavingsInsightsResponse } from '@cansy/shared-types';
import { authenticatedRequest } from '@/lib/authenticated-request';
import { useTranslation } from '@/lib/i18n/use-translation';

function getCurrentInsightPeriodMonth(): string {
  return getInsightPeriodMonth(new Date(), 'Europe/Istanbul');
}

export function useSavingsInsights() {
  const { locale } = useTranslation();
  const periodMonth = getCurrentInsightPeriodMonth();

  return useQuery({
    queryKey: ['ai', 'savings-insights', periodMonth, locale],
    queryFn: () =>
      authenticatedRequest<SavingsInsightsResponse>(
        `/ai/savings-insights?locale=${locale}`,
      ),
    staleTime: 30 * 24 * 60 * 60 * 1000,
    gcTime: 60 * 24 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
