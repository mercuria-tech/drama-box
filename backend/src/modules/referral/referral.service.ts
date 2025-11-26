import { Prisma } from '../../generated/prisma/client';
import prisma from '../../db/prisma';
import { ApiError } from '../../middleware/errorHandler';
import { v4 as uuid } from 'uuid';

const CODE_LENGTH = 8;

const generateReferralCode = () => {
  return uuid().replace(/-/g, '').substring(0, CODE_LENGTH).toUpperCase();
};

export class ReferralService {
  async getOrCreateReferralCode(userId: string) {
    let referral = await prisma.referralCode.findUnique({
      where: { userId },
    });

    if (!referral) {
      referral = await prisma.referralCode.create({
        data: {
          userId,
          code: generateReferralCode(),
        },
      });
    }

    return referral;
  }

  async applyReferralCode(referralCode: string, referredUserId: string) {
    const referralRecord = await prisma.referralCode.findUnique({
      where: { code: referralCode },
    });

    if (!referralRecord) {
      throw new ApiError(400, 'Invalid referral code');
    }

    if (referralRecord.userId === referredUserId) {
      throw new ApiError(400, 'Cannot use your own referral code');
    }

    // Check if referral already exists
    const existingReferral = await prisma.referral.findUnique({
      where: { referredId: referredUserId },
    });

    if (existingReferral) {
      return existingReferral;
    }

    return prisma.$transaction(async tx => {
      const referral = await tx.referral.create({
        data: {
          referrerId: referralRecord.userId,
          referredId: referredUserId,
          status: 'pending',
        },
      });

      await tx.referralCode.update({
        where: { userId: referralRecord.userId },
        data: { totalReferrals: { increment: 1 } },
      });

      return referral;
    });
  }

  async completeReferral(referredId: string) {
    const referral = await prisma.referral.findUnique({
      where: { referredId },
    });

    if (!referral || referral.status === 'completed') {
      return null;
    }

    return prisma.$transaction(async tx => {
      const updated = await tx.referral.update({
        where: { referredId },
        data: {
          status: 'completed',
          completedAt: new Date(),
        },
      });

      // Reward logic placeholder (coins/crypto)
      await tx.transaction.createMany({
        data: [
          {
            userId: referral.referrerId,
            type: 'reward',
            amount: new Prisma.Decimal(50),
            currency: 'coins',
            description: 'Referral bonus (referrer)',
          },
          {
            userId: referral.referredId,
            type: 'reward',
            amount: new Prisma.Decimal(50),
            currency: 'coins',
            description: 'Referral bonus (referred)',
          },
        ],
      });

      await tx.user.update({
        where: { id: referral.referrerId },
        data: { coinsBalance: { increment: 50 } },
      });

      await tx.user.update({
        where: { id: referral.referredId },
        data: { coinsBalance: { increment: 50 } },
      });

      return updated;
    });
  }

  async getReferralStats(userId: string) {
    const [code, referrals] = await Promise.all([
      this.getOrCreateReferralCode(userId),
      prisma.referral.findMany({
        where: { referrerId: userId },
        include: {
          referred: {
            select: { email: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      code: code.code,
      totalReferrals: code.totalReferrals,
      completed: referrals.filter(r => r.status === 'completed').length,
      pending: referrals.filter(r => r.status !== 'completed').length,
      referrals: referrals.map(ref => ({
        id: ref.id,
        referredEmail: ref.referred.email,
        status: ref.status,
        createdAt: ref.createdAt,
        completedAt: ref.completedAt,
      })),
    };
  }
}

const referralService = new ReferralService();

export default referralService;

