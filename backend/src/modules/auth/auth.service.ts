import crypto from 'crypto';
import type { User } from '../../generated/prisma/client';
import prisma from '../../db/prisma';
import { ApiError } from '../../middleware/errorHandler';
import { hashPassword, comparePassword } from '../../utils/password';
import { createEncryptedWallet } from '../../utils/wallet';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { env } from '../../config/env';
import { ttlInSeconds } from '../../utils/time';
import type { AuthTokens, LoginInput, RefreshInput, RegisterInput } from './types/auth.types';
import referralService from '../referral/referral.service';

const anonymizeUser = (user: User) => ({
  id: user.id,
  email: user.email,
  phone: user.phone,
  countryCode: user.countryCode,
  language: user.language,
  walletAddress: user.walletAddress,
  coinsBalance: user.coinsBalance,
  cryptoBalance: user.cryptoBalance,
  subscriptionTier: user.subscriptionTier,
  subscriptionExpires: user.subscriptionExpires,
  createdAt: user.createdAt,
});

const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

export class AuthService {
  async register(payload: RegisterInput) {
    const existingUser = await prisma.user.findUnique({
      where: { email: payload.email },
    });

    if (existingUser) {
      throw new ApiError(409, 'Email is already registered');
    }

    const [passwordHash, wallet] = await Promise.all([
      hashPassword(payload.password),
      Promise.resolve(createEncryptedWallet()),
    ]);

    const user = await prisma.user.create({
      data: {
        email: payload.email,
        phone: payload.phone ?? null,
        passwordHash,
        countryCode: payload.countryCode,
        language: payload.language,
        walletAddress: wallet.address,
        walletEncryptedPrivate: wallet.encryptedPrivateKey,
      },
    });

    if (payload.referralCode) {
      try {
        await referralService.applyReferralCode(payload.referralCode, user.id);
        await referralService.completeReferral(user.id);
      } catch (error) {
        // Ignore referral errors but log
        console.warn('Referral application failed:', (error as Error).message);
      }
    }

    const tokens = await this.createSessionTokens(user.id, payload.deviceId, payload.fingerprint);

    return {
      user: anonymizeUser(user),
      tokens,
    };
  }

  async login(payload: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: payload.email },
    });

    if (!user) {
      throw new ApiError(401, 'Invalid credentials');
    }

    const isPasswordValid = await comparePassword(payload.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid credentials');
    }

    const tokens = await this.createSessionTokens(user.id, payload.deviceId, payload.fingerprint);

    return {
      user: anonymizeUser(user),
      tokens,
    };
  }

  async refresh(payload: RefreshInput) {
    let decoded: { sub: string; deviceId?: string };
    try {
      decoded = verifyRefreshToken<{ sub: string; deviceId?: string }>(payload.refreshToken);
    } catch (error) {
      throw new ApiError(401, 'Invalid refresh token', error);
    }

    const tokenHash = hashToken(payload.refreshToken);

    const session = await prisma.userSession.findFirst({
      where: {
        userId: decoded.sub,
        deviceId: payload.deviceId,
        refreshTokenHash: tokenHash,
      },
    });

    if (!session || session.expiresAt < new Date()) {
      throw new ApiError(401, 'Session expired');
    }

    const tokens = await this.createSessionTokens(decoded.sub, payload.deviceId);

    return tokens;
  }

  private async createSessionTokens(userId: string, deviceId: string, fingerprint?: string): Promise<AuthTokens> {
    await prisma.userSession.deleteMany({
      where: {
        userId,
        deviceId,
      },
    });

    const accessToken = signAccessToken({ sub: userId, deviceId });
    const refreshToken = signRefreshToken({ sub: userId, deviceId });
    const refreshTokenHash = hashToken(refreshToken);
    const refreshExpiresAt = new Date(Date.now() + ttlInSeconds(env.JWT_REFRESH_TTL) * 1000);

    await prisma.userSession.create({
      data: {
        userId,
        deviceId,
        fingerprint: fingerprint ?? null,
        refreshTokenHash,
        expiresAt: refreshExpiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: ttlInSeconds(env.JWT_ACCESS_TTL),
      refreshExpiresIn: ttlInSeconds(env.JWT_REFRESH_TTL),
    };
  }
}

const authService = new AuthService();

export default authService;

