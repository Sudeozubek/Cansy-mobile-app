export interface SavingsInsightsResponse {
  summary: string;
  highlights: string[];
  source: 'ai' | 'deterministic';
  provider?: string;
  /** `YYYY-MM` in the user's timezone — one insight per calendar month. */
  periodMonth: string;
  /** ISO timestamp when this month's insight was generated. */
  generatedAt: string;
}
