import prisma from '../../db/prisma';
import { ApiError } from '../../middleware/errorHandler';

export class ProfileService {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        countryCode: true,
        language: true,
        walletAddress: true,
        coinsBalance: true,
        cryptoBalance: true,
        subscriptionTier: true,
        subscriptionExpires: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return user;
  }

  async updateProfile(userId: string, updates: { phone?: string; language?: string }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updates,
      select: {
        id: true,
        email: true,
        phone: true,
        countryCode: true,
        language: true,
        walletAddress: true,
        coinsBalance: true,
        cryptoBalance: true,
        subscriptionTier: true,
        subscriptionExpires: true,
        createdAt: true,
      },
    });

    return updated;
  }

  async getWatchHistory(userId: string) {
    const history = await prisma.watchHistory.findMany({
      where: { userId },
      include: {
        episode: {
          include: {
            series: {
              include: {
                translations: {
                  where: { language: 'en' },
                  take: 1,
                },
              },
            },
          },
        },
      },
      orderBy: { watchedAt: 'desc' },
      take: 50,
    });

    return history.map((h: (typeof history)[number]) => ({
      id: h.id,
      episodeId: h.episodeId,
      seriesTitle: h.episode.series.translations[0]?.title || 'Untitled',
      episodeNumber: h.episode.episodeNumber,
      watchSeconds: h.watchSeconds,
      cryptoEarned: Number(h.cryptoEarned),
      watchedAt: h.watchedAt,
    }));
  }

  async getStats(userId: string) {
    const [totalWatchTime, totalEarnings, totalEpisodes] = await Promise.all([
      prisma.watchHistory.aggregate({
        where: { userId },
        _sum: { watchSeconds: true },
      }),
      prisma.watchHistory.aggregate({
        where: { userId },
        _sum: { cryptoEarned: true },
      }),
      prisma.unlockedEpisode.count({
        where: { userId },
      }),
    ]);

    return {
      totalWatchTimeSeconds: totalWatchTime._sum.watchSeconds || 0,
      totalWatchTimeHours: Math.floor((totalWatchTime._sum.watchSeconds || 0) / 3600),
      totalEarnings: Number(totalEarnings._sum.cryptoEarned || 0),
      totalEpisodesUnlocked: totalEpisodes,
    };
  }
}

const profileService = new ProfileService();

export default profileService;

