import { Prisma } from '../../generated/prisma/client';
const { Decimal } = Prisma;
import prisma from '../../db/prisma';
import { ApiError } from '../../middleware/errorHandler';
import { calculateCryptoReward, getDailyCap } from '../../utils/cryptoRewards';
import { thetaService } from '../../services/theta/theta.service';
import type {
  WatchTrackingInput,
  WatchTrackingResult,
  UnlockEpisodeInput,
  UnlockEpisodeResult,
} from './types/watch.types';

export class WatchService {
  private async resolvePlaybackUrl(episode: { thetaVideoId: string | null; videoUrl: string }) {
    if (episode.thetaVideoId) {
      const playback = await thetaService.getPlaybackUrl(episode.thetaVideoId);
      if (playback) {
        return playback;
      }
    }
    return episode.videoUrl;
  }

  async trackWatch(payload: WatchTrackingInput): Promise<WatchTrackingResult> {
    // Validate episode exists
    const episode = await prisma.episode.findUnique({
      where: { id: payload.episodeId },
    });

    if (!episode) {
      throw new ApiError(404, 'Episode not found');
    }

    // Validate user exists and get subscription info
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // Check if episode is unlocked or free
    const isUnlocked = await this.isEpisodeUnlocked(payload.userId, payload.episodeId);
    if (!episode.isFree && !isUnlocked) {
      throw new ApiError(403, 'Episode is locked. Unlock it first.');
    }

    // Anti-cheat: Validate watch seconds (max episode duration + 10% buffer)
    const maxValidSeconds = Math.floor(episode.durationSecs * 1.1);
    if (payload.watchSeconds > maxValidSeconds) {
      throw new ApiError(400, 'Invalid watch time');
    }

    // Get today's earnings
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayEarnings = await prisma.watchHistory.aggregate({
      where: {
        userId: payload.userId,
        watchedAt: {
          gte: today,
          lt: tomorrow,
        },
      },
      _sum: {
        cryptoEarned: true,
      },
    });

    const dailyEarnings = Number(todayEarnings._sum.cryptoEarned || 0);
    const dailyCap = getDailyCap(user.subscriptionTier);
    const remainingCap = Math.max(0, dailyCap - dailyEarnings);

    // Calculate reward for this watch session
    let cryptoEarned = calculateCryptoReward(
      payload.watchSeconds,
      user.countryCode,
      user.subscriptionTier
    );

    // Apply daily cap
    if (cryptoEarned > remainingCap) {
      cryptoEarned = remainingCap;
    }

    // Only record if there's actual earning
    if (cryptoEarned > 0) {
      // Record watch history
      await prisma.watchHistory.create({
        data: {
          userId: payload.userId,
          episodeId: payload.episodeId,
          watchSeconds: payload.watchSeconds,
          cryptoEarned: new Decimal(cryptoEarned),
        },
      });

      // Update user's crypto balance
      await prisma.user.update({
        where: { id: payload.userId },
        data: {
          cryptoBalance: {
            increment: cryptoEarned,
          },
        },
      });

      // Update episode views
      await prisma.episode.update({
        where: { id: payload.episodeId },
        data: {
          views: {
            increment: 1,
          },
        },
      });
    }

    return {
      watchSeconds: payload.watchSeconds,
      cryptoEarned,
      dailyEarnings: dailyEarnings + cryptoEarned,
      dailyCap,
      remainingCap: Math.max(0, remainingCap - cryptoEarned),
    };
  }

  async unlockEpisode(payload: UnlockEpisodeInput): Promise<UnlockEpisodeResult> {
    const episode = await prisma.episode.findUnique({
      where: { id: payload.episodeId },
    });

    if (!episode) {
      throw new ApiError(404, 'Episode not found');
    }

    if (episode.isFree) {
      return {
        success: true,
        coinsSpent: 0,
        remainingCoins: 0,
        episodeUnlocked: true,
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // Check if already unlocked
    const existing = await prisma.unlockedEpisode.findUnique({
      where: {
        userId_episodeId: {
          userId: payload.userId,
          episodeId: payload.episodeId,
        },
      },
    });

    if (existing) {
      return {
        success: true,
        coinsSpent: 0,
        remainingCoins: user.coinsBalance,
        episodeUnlocked: true,
      };
    }

    // Check if user has enough coins
    if (user.coinsBalance < episode.coinCost) {
      throw new ApiError(400, 'Insufficient coins');
    }

    // Deduct coins and unlock episode
    await prisma.$transaction([
      prisma.user.update({
        where: { id: payload.userId },
        data: {
          coinsBalance: {
            decrement: episode.coinCost,
          },
        },
      }),
      prisma.unlockedEpisode.create({
        data: {
          userId: payload.userId,
          episodeId: payload.episodeId,
        },
      }),
      prisma.transaction.create({
        data: {
          userId: payload.userId,
          type: 'spend',
          amount: new Decimal(episode.coinCost),
          currency: 'coins',
          description: `Unlocked episode ${episode.episodeNumber}`,
        },
      }),
    ]);

    const updatedUser = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    return {
      success: true,
      coinsSpent: episode.coinCost,
      remainingCoins: updatedUser!.coinsBalance,
      episodeUnlocked: true,
    };
  }

  async getPlayUrl(episodeId: string, userId: string): Promise<string> {
    const episode = await prisma.episode.findUnique({
      where: { id: episodeId },
    });

    if (!episode) {
      throw new ApiError(404, 'Episode not found');
    }

    // Check if unlocked
    const isUnlocked = await this.isEpisodeUnlocked(userId, episodeId);
    if (!episode.isFree && !isUnlocked) {
      throw new ApiError(403, 'Episode is locked');
    }

    return this.resolvePlaybackUrl(episode);
  }

  private async isEpisodeUnlocked(userId: string, episodeId: string): Promise<boolean> {
    const episode = await prisma.episode.findUnique({
      where: { id: episodeId },
    });

    if (!episode || episode.isFree) {
      return episode?.isFree || false;
    }

    const unlocked = await prisma.unlockedEpisode.findUnique({
      where: {
        userId_episodeId: {
          userId,
          episodeId,
        },
      },
    });

    return !!unlocked;
  }
}

const watchService = new WatchService();

export default watchService;

