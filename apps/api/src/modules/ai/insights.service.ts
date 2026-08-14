import type { SavingsInsightsResponse } from '@cansy/shared-types';
import {
  getCansyScoreBand,
  getInsightPeriodMonth,
  roundMoney,
  toMonthlyAmount,
} from '@cansy/domain';
import { savingsInsightsResponseSchema } from '@cansy/validation';
import type { Prisma } from '@prisma/client';
import { getAIRouter } from '../../lib/ai.js';
import { decimalToNumber } from '../../lib/mappers.js';
import { prisma } from '../../lib/prisma.js';
import { DashboardService } from '../dashboard/dashboard.service.js';

const INSIGHTS_SYSTEM_PROMPT = `Sen Cansy tasarruf asistanısın. Sana verilen JSON'daki rakamları kullanarak Türkçe, sakin ve net bir özet yaz.
Yeni rakam uydurma. Kesin iddia etme. Potansiyel ve onaylanan tasarrufu karıştırma.
Sadece geçerli JSON döndür:
{
  "summary": "string (max 2 cümle)",
  "highlights": ["string", "..."] 
}`;

interface InsightContext {
  monthlySpend: number;
  confirmedSavings: number;
  potentialSavings: number;
  activeCount: number;
  attentionCount: number;
  upcomingWeekTotal: number;
  reviewSubscriptions: Array<{ name: string; score: number; monthlyAmount: number }>;
}

type GeneratedInsight = Pick<
  SavingsInsightsResponse,
  'summary' | 'highlights' | 'source' | 'provider'
>;

export class InsightsService {
  private readonly dashboard = new DashboardService();

  async buildContext(userId: string): Promise<InsightContext> {
    const dashboard = await this.dashboard.get(userId);
    const subscriptions = await prisma.subscription.findMany({
      where: { userId, status: 'active' },
      include: { provider: true },
    });

    const reviewSubscriptions = subscriptions
      .filter((sub) => sub.cansScore !== null && (sub.cansScore ?? 100) < 80)
      .map((sub) => ({
        name: sub.provider?.name ?? sub.customName ?? 'Abonelik',
        score: sub.cansScore ?? 0,
        monthlyAmount: roundMoney(
          toMonthlyAmount(decimalToNumber(sub.amount), sub.billingCycle),
        ),
      }))
      .sort((a, b) => a.score - b.score)
      .slice(0, 3);

    return {
      monthlySpend: dashboard.monthlySpend,
      confirmedSavings: dashboard.confirmedSavings,
      potentialSavings: dashboard.potentialSavings,
      activeCount: dashboard.activeCount,
      attentionCount: dashboard.attentionCount,
      upcomingWeekTotal: dashboard.upcomingThisWeek.total,
      reviewSubscriptions,
    };
  }

  buildDeterministicInsights(context: InsightContext): GeneratedInsight {
    const highlights: string[] = [];

    if (context.confirmedSavings > 0) {
      highlights.push(`Onaylanan tasarrufun: ₺${context.confirmedSavings.toLocaleString('tr-TR')}.`);
    }
    if (context.potentialSavings > 0) {
      highlights.push(`Potansiyel tasarruf: ₺${context.potentialSavings.toLocaleString('tr-TR')}.`);
    }
    if (context.attentionCount > 0) {
      highlights.push(`${context.attentionCount} abonelik inceleme gerektiriyor.`);
    }
    if (context.upcomingWeekTotal > 0) {
      highlights.push(
        `Bu hafta yaklaşık ₺${context.upcomingWeekTotal.toLocaleString('tr-TR')} ödeme var.`,
      );
    }
    if (highlights.length === 0) {
      highlights.push('Aboneliklerini düzenli tutmaya devam et.');
    }

    const band = getCansyScoreBand(
      context.reviewSubscriptions[0]?.score ?? 100,
    );

    return {
      summary: `Aylık abonelik harcaman ₺${context.monthlySpend.toLocaleString('tr-TR')}. ${context.activeCount} aktif aboneliğin var; portföyün ${band === 'good' ? 'genel olarak dengeli' : 'bazı kalemlerde iyileştirme fırsatı sunuyor'}.`,
      highlights: highlights.slice(0, 4),
      source: 'deterministic',
    };
  }

  private async generateInsight(context: InsightContext): Promise<GeneratedInsight> {
    try {
      const ai = getAIRouter();
      const result = await ai.complete(
        'insight_text',
        [
          { role: 'system', content: INSIGHTS_SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Bu verilerle tasarruf analizi yaz:\n${JSON.stringify(context)}`,
          },
        ],
        { json: true, temperature: 0.3, maxTokens: 700 },
      );

      const parsed = savingsInsightsResponseSchema.parse(JSON.parse(result.content));
      return {
        ...parsed,
        source: 'ai',
        provider: result.provider,
      };
    } catch {
      return this.buildDeterministicInsights(context);
    }
  }

  private toResponse(
    row: {
      summary: string;
      highlights: Prisma.JsonValue;
      source: string;
      provider: string | null;
      periodMonth: string;
      generatedAt: Date;
    },
  ): SavingsInsightsResponse {
    const highlights = Array.isArray(row.highlights)
      ? row.highlights.filter((item): item is string => typeof item === 'string')
      : [];

    return {
      summary: row.summary,
      highlights,
      source: row.source === 'ai' ? 'ai' : 'deterministic',
      provider: row.provider ?? undefined,
      periodMonth: row.periodMonth,
      generatedAt: row.generatedAt.toISOString(),
    };
  }

  async getSavingsInsights(userId: string): Promise<SavingsInsightsResponse> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { timezone: true },
    });
    const timeZone = user?.timezone ?? 'Europe/Istanbul';
    const periodMonth = getInsightPeriodMonth(new Date(), timeZone);

    const existing = await prisma.savingsInsight.findUnique({
      where: {
        userId_periodMonth: { userId, periodMonth },
      },
    });

    if (existing) {
      return this.toResponse(existing);
    }

    const context = await this.buildContext(userId);
    const generated = await this.generateInsight(context);
    const generatedAt = new Date();

    try {
      const saved = await prisma.savingsInsight.create({
        data: {
          userId,
          periodMonth,
          summary: generated.summary,
          highlights: generated.highlights,
          source: generated.source,
          provider: generated.provider,
          generatedAt,
        },
      });

      return this.toResponse(saved);
    } catch (error) {
      const isUniqueViolation =
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002';

      if (!isUniqueViolation) {
        throw error;
      }

      const raced = await prisma.savingsInsight.findUnique({
        where: {
          userId_periodMonth: { userId, periodMonth },
        },
      });

      if (!raced) {
        throw error;
      }

      return this.toResponse(raced);
    }
  }
}
