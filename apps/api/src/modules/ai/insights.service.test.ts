import { describe, expect, it } from 'vitest';
import { InsightsService } from './insights.service.js';

describe('InsightsService.buildDeterministicInsights', () => {
  const service = new InsightsService();

  it('builds summary from pre-calculated context without inventing values', () => {
    const result = service.buildDeterministicInsights({
      monthlySpend: 450,
      confirmedSavings: 120,
      potentialSavings: 80,
      activeCount: 5,
      attentionCount: 2,
      upcomingWeekTotal: 200,
      reviewSubscriptions: [{ name: 'Netflix', score: 42, monthlyAmount: 149.99 }],
    });

    expect(result.source).toBe('deterministic');
    expect(result.summary).toContain('450');
    expect(result.highlights.some((item) => item.includes('120'))).toBe(true);
    expect(result.highlights.some((item) => item.includes('2 abonelik'))).toBe(true);
  });
});
