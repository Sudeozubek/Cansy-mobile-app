import type { AuthResponse, UserPublic } from '@cansy/shared-types';
import type {
  LoginBody,
  RefreshBody,
  RegisterBody,
  UpdateMeBody,
} from '@cansy/validation';
import type { FastifyInstance } from 'fastify';
import { AppError } from '../../lib/errors.js';
import { toUserPublic } from '../../lib/mappers.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';
import { prisma } from '../../lib/prisma.js';
import {
  createRefreshToken,
  hashRefreshToken,
  parseDurationToMs,
} from '../../lib/tokens.js';

export class AuthService {
  constructor(
    private readonly app: FastifyInstance,
    private readonly refreshExpiresIn: string,
  ) {}

  async register(input: RegisterBody): Promise<AuthResponse> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new AppError('CONFLICT', 'Bu e-posta adresi zaten kayıtlı.', 409);
    }

    const user = await prisma.user.create({
      data: {
        email: input.email.toLowerCase(),
        passwordHash: await hashPassword(input.password),
        firstName: input.firstName,
        lastName: input.lastName,
      },
    });

    await this.recordSuccessfulAuth(user.id);
    return this.issueAuthResponse(user);
  }

  async login(input: LoginBody): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (!user) {
      throw new AppError(
        'NOT_FOUND',
        'Bu e-posta ile kayıtlı hesap bulunamadı. Lütfen kayıt ol.',
        404,
      );
    }

    if (!(await verifyPassword(input.password, user.passwordHash))) {
      await prisma.userLoginEvent.create({
        data: {
          userId: user.id,
          success: false,
          failureReason: 'invalid_password',
        },
      });
      throw new AppError('UNAUTHORIZED', 'Şifre hatalı.', 401);
    }

    if (user.status === 'suspended') {
      throw new AppError('FORBIDDEN', 'Hesabın askıya alındı.', 403);
    }

    if (user.status === 'deleted') {
      throw new AppError('NOT_FOUND', 'Bu e-posta ile kayıtlı hesap bulunamadı. Lütfen kayıt ol.', 404);
    }

    await this.recordSuccessfulAuth(user.id);
    return this.issueAuthResponse(user);
  }

  async refresh(input: RefreshBody): Promise<AuthResponse> {
    const tokenHash = hashRefreshToken(input.refreshToken);
    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new AppError('UNAUTHORIZED', 'Oturum yenilenemedi.', 401);
    }

    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.issueAuthResponse(stored.user);
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    const tokenHash = hashRefreshToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async getMe(userId: string): Promise<UserPublic> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError('NOT_FOUND', 'Kullanıcı bulunamadı.', 404);
    return toUserPublic(user);
  }

  async updateMe(userId: string, input: UpdateMeBody): Promise<UserPublic> {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        preferredCurrency: input.preferredCurrency,
        timezone: input.timezone,
        themePreference: input.themePreference,
      },
    });
    return toUserPublic(user);
  }

  async deleteMe(userId: string, password: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError('NOT_FOUND', 'Kullanıcı bulunamadı.', 404);
    }

    if (!(await verifyPassword(password, user.passwordHash))) {
      throw new AppError('UNAUTHORIZED', 'Şifre hatalı.', 401);
    }

    await prisma.user.delete({ where: { id: userId } });
  }

  private async issueAuthResponse(user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    preferredCurrency: string;
    timezone: string;
    themePreference: string;
    createdAt: Date;
    updatedAt: Date;
  }): Promise<AuthResponse> {
    const accessToken = await this.app.jwt.sign({
      sub: user.id,
      email: user.email,
    });

    const refreshToken = createRefreshToken();
    const expiresAt = new Date(Date.now() + parseDurationToMs(this.refreshExpiresIn));

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt,
      },
    });

    return {
      user: toUserPublic(user as Parameters<typeof toUserPublic>[0]),
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: parseDurationToMs(
          (this.app.jwt.options.sign?.expiresIn as string | undefined) ?? '15m',
        ),
      },
    };
  }

  private async recordSuccessfulAuth(userId: string): Promise<void> {
    const now = new Date();
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { firstLoginAt: true },
    });

    if (!user) {
      return;
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: {
          firstLoginAt: user.firstLoginAt ?? now,
          lastLoginAt: now,
          lastSeenAt: now,
          loginCount: { increment: 1 },
        },
      }),
      prisma.userLoginEvent.create({
        data: {
          userId,
          success: true,
        },
      }),
    ]);
  }
}
