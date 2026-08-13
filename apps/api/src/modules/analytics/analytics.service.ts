import type { AnalyticsEventsBody } from '@cansy/validation';
import { prisma } from '../../lib/prisma.js';

interface SessionMeta {
  platform?: string;
  appVersion?: string;
  deviceModel?: string;
  timezone?: string;
}

export class AnalyticsService {
  async ingestEvents(userId: string, body: AnalyticsEventsBody): Promise<{ accepted: number }> {
    const sessionMeta: SessionMeta = {
      platform: body.platform,
      appVersion: body.appVersion,
      deviceModel: body.deviceModel,
      timezone: body.timezone,
    };

    if (body.sessionId) {
      await this.ensureSession(userId, body.sessionId, sessionMeta);
    }

    const hasSessionEnd = body.events.some((event) => event.event === 'session_end');
    if (body.sessionId && hasSessionEnd) {
      await prisma.userSession.updateMany({
        where: { id: body.sessionId, userId },
        data: { endedAt: new Date() },
      });
    }

    await prisma.analyticsEvent.createMany({
      data: body.events.map((event) => ({
        userId,
        sessionId: body.sessionId,
        screen: event.screen,
        event: event.event,
        properties: event.properties ?? undefined,
        occurredAt: event.occurredAt ? new Date(event.occurredAt) : new Date(),
      })),
    });

    return { accepted: body.events.length };
  }

  private async ensureSession(
    userId: string,
    sessionId: string,
    meta: SessionMeta,
  ): Promise<void> {
    const existing = await prisma.userSession.findUnique({
      where: { id: sessionId },
      select: { userId: true },
    });

    if (existing && existing.userId !== userId) {
      return;
    }

    if (!existing) {
      await prisma.userSession.create({
        data: {
          id: sessionId,
          userId,
          platform: meta.platform,
          appVersion: meta.appVersion,
          deviceModel: meta.deviceModel,
          timezone: meta.timezone,
        },
      });
    }
  }
}
