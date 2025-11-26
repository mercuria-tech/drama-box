import type { User, Episode } from '../../../generated/prisma/client';
import { WatchService } from '../watch.service';
import prisma from '../../../db/prisma';
import { ApiError } from '../../../middleware/errorHandler';
import * as cryptoRewardsUtils from '../../../utils/cryptoRewards';
import { thetaService } from '../../../services/theta/theta.service';

jest.mock('../../../db/prisma', () => ({
  episode: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  watchHistory: {
    findFirst: jest.fn(),
    create: jest.fn(),
    aggregate: jest.fn(),
  },
  userEpisodeUnlock: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
}));

jest.mock('../../../utils/cryptoRewards', () => ({
  calculateCryptoReward: jest.fn(),
  getDailyCap: jest.fn(),
}));

jest.mock('../../../services/theta/theta.service', () => ({
  thetaService: {
    getPlaybackUrl: jest.fn(),
  },
}));

const mockEpisode = {
  id: 'ep-1',
  seriesId: 'series-1',
  episodeNumber: 1,
  title: 'Episode 1',
  description: 'Test episode',
  videoUrl: 'https://video.url',
  thetaVideoId: null,
  durationSecs: 600,
  views: 100,
  unlockCost: 50,
  isFree: false,
  releaseDate: new Date(),
  createdAt: new Date(),
  updatedAt: new Date(),
} as unknown as Episode;

const mockUser = {
  id: 'user-1',
  email: 'test@dramabox.tv',
  countryCode: 'IR',
  subscriptionTier: 'premium',
  cryptoBalance: 0,
  coinsBalance: 1000,
  createdAt: new Date(),
  updatedAt: new Date(),
} as unknown as User;

describe('WatchService', () => {
  const watchService = new WatchService();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('trackWatch', () => {
    it('should successfully track watch and calculate rewards', async () => {
      const watchSeconds = 300;
      const cryptoReward = 0.005;

      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(mockEpisode);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.watchHistory.findFirst as jest.Mock).mockResolvedValue(null);
      (cryptoRewardsUtils.calculateCryptoReward as jest.Mock).mockReturnValue(cryptoReward);
      (cryptoRewardsUtils.getDailyCap as jest.Mock).mockReturnValue(1.0);
      (prisma.watchHistory.aggregate as jest.Mock).mockResolvedValue({
        _sum: { cryptoEarned: 0 },
      });
      (prisma.watchHistory.create as jest.Mock).mockResolvedValue({
        id: 'watch-1',
        cryptoEarned: cryptoReward,
      });
      (prisma.user.update as jest.Mock).mockResolvedValue(mockUser);
      (prisma.episode.update as jest.Mock).mockResolvedValue(mockEpisode);

      const result = await watchService.trackWatch({
        userId: 'user-1',
        episodeId: 'ep-1',
        watchSeconds,
        deviceId: 'device-1',
      });

      expect(result.cryptoEarned).toBe(cryptoReward);
      expect(result.watchSeconds).toBe(watchSeconds);
      expect(prisma.watchHistory.create).toHaveBeenCalled();
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          cryptoBalance: {
            increment: cryptoReward,
          },
        },
      });
    });

    it('should throw error if episode not found', async () => {
      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        watchService.trackWatch({
          userId: 'user-1',
          episodeId: 'nonexistent',
          watchSeconds: 100,
          deviceId: 'device-1',
        })
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if user not found', async () => {
      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(mockEpisode);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        watchService.trackWatch({
          userId: 'nonexistent',
          episodeId: 'ep-1',
          watchSeconds: 100,
          deviceId: 'device-1',
        })
      ).rejects.toThrow(ApiError);
    });

    it('should reject if watch seconds exceed episode duration + 10%', async () => {
      const excessiveSeconds = mockEpisode.durationSecs * 1.2;

      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(mockEpisode);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.watchHistory.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(
        watchService.trackWatch({
          userId: 'user-1',
          episodeId: 'ep-1',
          watchSeconds: excessiveSeconds,
          deviceId: 'device-1',
        })
      ).rejects.toThrow('Invalid watch time');
    });

    it('should apply daily cap to rewards', async () => {
      const watchSeconds = 600;
      const dailyCap = 0.5;
      const calculatedReward = 0.8;

      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(mockEpisode);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (cryptoRewardsUtils.calculateCryptoReward as jest.Mock).mockReturnValue(calculatedReward);
      (cryptoRewardsUtils.getDailyCap as jest.Mock).mockReturnValue(dailyCap);
      (prisma.watchHistory.aggregate as jest.Mock).mockResolvedValue({
        _sum: { cryptoEarned: 0 },
      });
      (prisma.watchHistory.create as jest.Mock).mockResolvedValue({});
      (prisma.user.update as jest.Mock).mockResolvedValue(mockUser);
      (prisma.episode.update as jest.Mock).mockResolvedValue(mockEpisode);

      const result = await watchService.trackWatch({
        userId: 'user-1',
        episodeId: 'ep-1',
        watchSeconds,
        deviceId: 'device-1',
      });

      // Reward should be capped at dailyCap
      expect(result.cryptoEarned).toBeLessThanOrEqual(dailyCap);
    });

    it('should not record watch if crypto earned is 0', async () => {
      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(mockEpisode);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (cryptoRewardsUtils.calculateCryptoReward as jest.Mock).mockReturnValue(0);
      (cryptoRewardsUtils.getDailyCap as jest.Mock).mockReturnValue(1.0);
      (prisma.watchHistory.aggregate as jest.Mock).mockResolvedValue({
        _sum: { cryptoEarned: 1.0 }, // Already at cap
      });

      await watchService.trackWatch({
        userId: 'user-1',
        episodeId: 'ep-1',
        watchSeconds: 100,
        deviceId: 'device-1',
      });

      expect(prisma.watchHistory.create).not.toHaveBeenCalled();
    });

    it('should throw error if locked episode is not unlocked', async () => {
      const lockedEpisode = { ...mockEpisode, isFree: false };

      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(lockedEpisode);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.userEpisodeUnlock.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        watchService.trackWatch({
          userId: 'user-1',
          episodeId: 'ep-1',
          watchSeconds: 100,
          deviceId: 'device-1',
        })
      ).rejects.toThrow('Episode is locked');
    });
  });

  describe('unlockEpisode', () => {
    it('should unlock free episode without cost', async () => {
      const freeEpisode = { ...mockEpisode, isFree: true, unlockCost: 0 };

      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(freeEpisode);

      const result = await watchService.unlockEpisode({
        userId: 'user-1',
        episodeId: 'ep-1',
      });

      expect(result.coinsSpent).toBe(0);
      expect(result.episodeUnlocked).toBe(true);
      expect(prisma.userEpisodeUnlock.create).not.toHaveBeenCalled();
    });

    it('should unlock paid episode with sufficient coins', async () => {
      const paidEpisode = { ...mockEpisode, unlockCost: 50 };
      const userWithCoins = { ...mockUser, coinsBalance: 500 };

      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(paidEpisode);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(userWithCoins);
      (prisma.userEpisodeUnlock.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...userWithCoins,
        coinsBalance: 450,
      });
      (prisma.userEpisodeUnlock.create as jest.Mock).mockResolvedValue({
        id: 'unlock-1',
      });

      const result = await watchService.unlockEpisode({
        userId: 'user-1',
        episodeId: 'ep-1',
      });

      expect(result.coinsSpent).toBe(50);
      expect(result.episodeUnlocked).toBe(true);
      expect(prisma.user.update).toHaveBeenCalled();
    });

    it('should throw error if user has insufficient coins', async () => {
      const paidEpisode = { ...mockEpisode, unlockCost: 500 };
      const userWithoutCoins = { ...mockUser, coinsBalance: 100 };

      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(paidEpisode);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(userWithoutCoins);

      await expect(
        watchService.unlockEpisode({
          userId: 'user-1',
          episodeId: 'ep-1',
        })
      ).rejects.toThrow('Insufficient coins');
    });

    it('should not unlock if already unlocked', async () => {
      const paidEpisode = { ...mockEpisode, unlockCost: 50 };

      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(paidEpisode);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.userEpisodeUnlock.findUnique as jest.Mock).mockResolvedValue({
        id: 'unlock-1',
      });

      const result = await watchService.unlockEpisode({
        userId: 'user-1',
        episodeId: 'ep-1',
      });

      expect(result.coinsSpent).toBe(0);
      expect(prisma.userEpisodeUnlock.create).not.toHaveBeenCalled();
    });

    it('should throw error if episode not found', async () => {
      (prisma.episode.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        watchService.unlockEpisode({
          userId: 'user-1',
          episodeId: 'nonexistent',
        })
      ).rejects.toThrow(ApiError);
    });
  });

  describe('getWatchHistory', () => {
    it('should retrieve user watch history with pagination', async () => {
      const mockHistory = [
        {
          id: 'watch-1',
          episodeId: 'ep-1',
          watchSeconds: 300,
          cryptoEarned: 0.005,
          watchedAt: new Date(),
        },
      ];

      (prisma.watchHistory.findMany as jest.Mock).mockResolvedValue(mockHistory);

      // Note: getWatchHistory method needs to be exposed for testing
      // This is a placeholder - adjust based on actual method signature
      const result = await (watchService as any).getWatchHistory('user-1', 1, 10);

      expect(Array.isArray(result)).toBe(true);
    });
  });
});
