import prisma from '../../../db/prisma';
import { ApiError } from '../../../middleware/errorHandler';
import * as passwordUtils from '../../../utils/password';
import * as jwtUtils from '../../../utils/jwt';
import type {
  CreateSeriesDto,
  UpdateSeriesDto,
  CreateEpisodeDto,
  UpdateEpisodeDto,
  UserStatusUpdateDto,
  UserListQuery,
} from './admin.dto';

const ADMIN_CREDENTIALS = process.env.ADMIN_EMAIL || 'admin@dramabox.tv';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '';

export class AdminService {
  // ============ AUTHENTICATION ============

  async login(email: string, password: string) {
    // For MVP, use environment-based admin credentials
    if (email !== ADMIN_CREDENTIALS) {
      throw new ApiError(401, 'Invalid admin credentials');
    }

    // In production, hash would be stored in DB
    const passwordValid = await passwordUtils.comparePassword(password, ADMIN_PASSWORD_HASH);

    if (!passwordValid) {
      throw new ApiError(401, 'Invalid admin credentials');
    }

    const token = jwtUtils.signAccessToken(
      { userId: 'admin', email, role: 'admin' },
      { expiresIn: '24h' }
    );

    return {
      token,
      admin: { email, role: 'admin' },
    };
  }

  // ============ SERIES MANAGEMENT ============

  async createSeries(data: CreateSeriesDto) {
    const series = await prisma.series.create({
      data: {
        title: data.title,
        description: data.description,
        genre: data.genre,
        coverImageUrl: data.coverImageUrl,
        language: data.language,
        releaseDate: data.releaseDate,
        status: data.status,
      },
    });

    return series;
  }

  async getSeries(id: string) {
    const series = await prisma.series.findUnique({
      where: { id },
      include: { episodes: true },
    });

    if (!series) {
      throw new ApiError(404, 'Series not found');
    }

    return series;
  }

  async listSeries(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [series, total] = await Promise.all([
      prisma.series.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { episodes: true } } },
      }),
      prisma.series.count(),
    ]);

    return {
      data: series,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async updateSeries(id: string, data: UpdateSeriesDto) {
    const series = await prisma.series.findUnique({ where: { id } });

    if (!series) {
      throw new ApiError(404, 'Series not found');
    }

    const updated = await prisma.series.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description && { description: data.description }),
        ...(data.genre && { genre: data.genre }),
        ...(data.coverImageUrl && { coverImageUrl: data.coverImageUrl }),
        ...(data.language && { language: data.language }),
        ...(data.releaseDate && { releaseDate: data.releaseDate }),
        ...(data.status && { status: data.status }),
      },
    });

    return updated;
  }

  async deleteSeries(id: string) {
    const series = await prisma.series.findUnique({ where: { id } });

    if (!series) {
      throw new ApiError(404, 'Series not found');
    }

    // Delete episodes first (cascade)
    await prisma.episode.deleteMany({ where: { seriesId: id } });

    await prisma.series.delete({ where: { id } });

    return { success: true, message: 'Series deleted successfully' };
  }

  // ============ EPISODE MANAGEMENT ============

  async createEpisode(data: CreateEpisodeDto) {
    const series = await prisma.series.findUnique({
      where: { id: data.seriesId },
    });

    if (!series) {
      throw new ApiError(404, 'Series not found');
    }

    const episode = await prisma.episode.create({
      data: {
        seriesId: data.seriesId,
        episodeNumber: data.episodeNumber,
        title: data.title,
        description: data.description,
        videoUrl: data.videoUrl,
        thetaVideoId: data.thetaVideoId,
        durationSecs: data.durationSecs,
        unlockCost: data.unlockCost,
        isFree: data.isFree,
        releaseDate: data.releaseDate,
      },
    });

    return episode;
  }

  async getEpisode(id: string) {
    const episode = await prisma.episode.findUnique({
      where: { id },
      include: { series: true },
    });

    if (!episode) {
      throw new ApiError(404, 'Episode not found');
    }

    return episode;
  }

  async listEpisodes(seriesId: string, page = 1, limit = 50) {
    const skip = (page - 1) * limit;

    const series = await prisma.series.findUnique({ where: { id: seriesId } });

    if (!series) {
      throw new ApiError(404, 'Series not found');
    }

    const [episodes, total] = await Promise.all([
      prisma.episode.findMany({
        where: { seriesId },
        skip,
        take: limit,
        orderBy: { episodeNumber: 'asc' },
      }),
      prisma.episode.count({ where: { seriesId } }),
    ]);

    return {
      data: episodes,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async updateEpisode(id: string, data: UpdateEpisodeDto) {
    const episode = await prisma.episode.findUnique({ where: { id } });

    if (!episode) {
      throw new ApiError(404, 'Episode not found');
    }

    const updated = await prisma.episode.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description && { description: data.description }),
        ...(data.videoUrl && { videoUrl: data.videoUrl }),
        ...(data.thetaVideoId && { thetaVideoId: data.thetaVideoId }),
        ...(data.durationSecs && { durationSecs: data.durationSecs }),
        ...(data.unlockCost !== undefined && { unlockCost: data.unlockCost }),
        ...(data.isFree !== undefined && { isFree: data.isFree }),
        ...(data.releaseDate && { releaseDate: data.releaseDate }),
      },
    });

    return updated;
  }

  async deleteEpisode(id: string) {
    const episode = await prisma.episode.findUnique({ where: { id } });

    if (!episode) {
      throw new ApiError(404, 'Episode not found');
    }

    await prisma.episode.delete({ where: { id } });

    return { success: true, message: 'Episode deleted successfully' };
  }

  // ============ ANALYTICS ============

  async getOverviewAnalytics(startDate?: Date, endDate?: Date) {
    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Last 30 days
    const end = endDate || new Date();

    const [totalUsers, activeUsers, totalRevenue, totalClaims] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: {
          updatedAt: { gte: start, lte: end },
        },
      }),
      prisma.transaction.aggregate({
        where: {
          createdAt: { gte: start, lte: end },
          type: { in: ['coin_purchase', 'subscription'] },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.count({
        where: {
          createdAt: { gte: start, lte: end },
          type: 'claim',
        },
      }),
    ]);

    return {
      totalUsers,
      activeUsers,
      totalRevenue: Number(totalRevenue._sum.amount || 0),
      totalClaims,
      dateRange: { start, end },
    };
  }

  async getWatchAnalytics(startDate?: Date, endDate?: Date) {
    const start = startDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // Last 7 days
    const end = endDate || new Date();

    const watchData = await prisma.watchHistory.groupBy({
      by: ['createdAt'],
      where: {
        watchedAt: { gte: start, lte: end },
      },
      _sum: {
        watchSeconds: true,
        cryptoEarned: true,
      },
      _count: true,
      orderBy: { createdAt: 'asc' },
    });

    return {
      data: watchData,
      dateRange: { start, end },
    };
  }

  async getRevenueAnalytics(startDate?: Date, endDate?: Date) {
    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate || new Date();

    const revenueByType = await prisma.transaction.groupBy({
      by: ['type'],
      where: {
        createdAt: { gte: start, lte: end },
      },
      _sum: { amount: true },
      _count: true,
    });

    return {
      data: revenueByType.map((item) => ({
        type: item.type,
        totalAmount: Number(item._sum.amount || 0),
        count: item._count,
      })),
      dateRange: { start, end },
    };
  }

  // ============ USER MANAGEMENT ============

  async listUsers(query: UserListQuery) {
    const skip = (query.page - 1) * query.limit;

    const where: any = {};

    if (query.search) {
      where.OR = [
        { email: { contains: query.search, mode: 'insensitive' } },
        { walletAddress: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.status) {
      where.status = query.status;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { [query.sortBy]: query.sortOrder },
        select: {
          id: true,
          email: true,
          walletAddress: true,
          cryptoBalance: true,
          coinsBalance: true,
          subscriptionTier: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data: users,
      total,
      page: query.page,
      pages: Math.ceil(total / query.limit),
    };
  }

  async getUserDetail(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        watchHistory: { take: 10, orderBy: { createdAt: 'desc' } },
        transactions: { take: 10, orderBy: { createdAt: 'desc' } },
      },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return user;
  }

  async updateUserStatus(userId: string, data: UserStatusUpdateDto) {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        status: data.status,
      },
    });

    return updated;
  }

  async getUserWatchHistory(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const [history, total] = await Promise.all([
      prisma.watchHistory.findMany({
        where: { userId },
        skip,
        take: limit,
        include: { episode: { select: { title: true, series: { select: { title: true } } } } },
        orderBy: { watchedAt: 'desc' },
      }),
      prisma.watchHistory.count({ where: { userId } }),
    ]);

    return {
      data: history,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }
}

const adminService = new AdminService();

export default adminService;
