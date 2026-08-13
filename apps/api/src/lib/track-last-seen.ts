import { prisma } from './prisma.js';

const lastSeenByUser = new Map<string, number>();
const THROTTLE_MS = 15 * 60 * 1000;

export async function touchLastSeen(userId: string): Promise<void> {
  const now = Date.now();
  const last = lastSeenByUser.get(userId) ?? 0;
  if (now - last < THROTTLE_MS) {
    return;
  }

  lastSeenByUser.set(userId, now);

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { lastSeenAt: new Date(now) },
    });
  } catch {
    // User may have been deleted between auth and update.
  }
}

/** Test helper */
export function resetLastSeenThrottle(): void {
  lastSeenByUser.clear();
}
