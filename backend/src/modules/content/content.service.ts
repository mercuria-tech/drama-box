import prisma from '../../db/prisma';
import { ApiError } from '../../middleware/errorHandler';
import type {
  SeriesListItem,
  SeriesDetail,
  EpisodeListItem,
  EpisodeDetail,
  PaginatedResponse,
} from './types/content.types';
import { thetaService } from '../../services/theta/theta.service';

export class ContentService {
  private async getPlaybackInfo(episode: { thetaVideoId: string | null; videoUrl: string }) {
    if (episode.thetaVideoId) {
      const playbackUrl = await thetaService.getPlaybackUrl(episode.thetaVideoId);
      if (playbackUrl) {
        return { url: playbackUrl, provider: 'theta' as const };
      }
    }

    return { url: episode.videoUrl, provider: 'direct' as const };
  }

  async getSeries(
    language: string,
    page: number,
    limit: number,
    filters?: { genre?: string; country?: string; featured?: boolean }
  ): Promise<PaginatedResponse<SeriesListItem>> {
    const skip = (page - 1) * limit;

    const where: any = {
      translations: {
        some: {
          language,
        },
      },
    };

    if (filters?.genre) {
      where.translations = {
        ...where.translations,
        some: {
          ...where.translations.some,
          genre: filters.genre,
        },
      };
    }

    if (filters?.country) {
      where.productionCountry = filters.country;
    }

    if (filters?.featured !== undefined) {
      where.isFeatured = filters.featured;
    }

    const [series, total] = await Promise.all([
      prisma.series.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { isFeatured: 'desc' },
          { views: 'desc' },
          { createdAt: 'desc' },
        ],
        include: {
          translations: {
            where: { language },
            take: 1,
          },
        },
      }),
      prisma.series.count({ where }),
    ]);

    const data: SeriesListItem[] = series.map((s: any) => {
      const translation = s.translations[0];
      return {
        id: s.id,
        thumbnailUrl: s.thumbnailUrl,
        productionCountry: s.productionCountry,
        totalEpisodes: s.totalEpisodes,
        isFeatured: s.isFeatured,
        views: s.views,
        title: translation?.title || 'Untitled',
        description: translation?.description || null,
        genre: translation?.genre || null,
        createdAt: s.createdAt,
      };
    });

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getSeriesById(seriesId: string, language: string): Promise<SeriesDetail> {
    const series = await prisma.series.findUnique({
      where: { id: seriesId },
      include: {
        translations: {
          where: { language },
          take: 1,
        },
        episodes: {
          orderBy: { episodeNumber: 'asc' },
          include: {
            translations: {
              where: { language },
              take: 1,
            },
          },
        },
      },
    });

    if (!series) {
      throw new ApiError(404, 'Series not found');
    }

    const translation = series.translations[0];
    const episodes: EpisodeListItem[] = series.episodes.map((ep: any) => {
      const epTranslation = ep.translations[0];
      return {
        id: ep.id,
        episodeNumber: ep.episodeNumber,
        durationSecs: ep.durationSecs,
        coinCost: ep.coinCost,
        isFree: ep.isFree,
        views: ep.views,
        title: epTranslation?.title || null,
        subtitleUrl: epTranslation?.subtitleUrl || null,
        videoProvider: ep.thetaVideoId ? 'theta' : 'direct',
      };
    });

    return {
      id: series.id,
      thumbnailUrl: series.thumbnailUrl,
      productionCountry: series.productionCountry,
      totalEpisodes: series.totalEpisodes,
      isFeatured: series.isFeatured,
      views: series.views,
      title: translation?.title || 'Untitled',
      description: translation?.description || null,
      genre: translation?.genre || null,
      createdAt: series.createdAt,
      episodes,
    };
  }

  async getSeriesEpisodes(
    seriesId: string,
    language: string
  ): Promise<EpisodeListItem[]> {
    const series = await prisma.series.findUnique({
      where: { id: seriesId },
    });

    if (!series) {
      throw new ApiError(404, 'Series not found');
    }

    const episodes = await prisma.episode.findMany({
      where: { seriesId },
      orderBy: { episodeNumber: 'asc' },
      include: {
        translations: {
          where: { language },
          take: 1,
        },
      },
    });

    return episodes.map((ep: any) => {
      const translation = ep.translations[0];
      return {
        id: ep.id,
        episodeNumber: ep.episodeNumber,
        durationSecs: ep.durationSecs,
        coinCost: ep.coinCost,
        isFree: ep.isFree,
        views: ep.views,
        title: translation?.title || null,
        subtitleUrl: translation?.subtitleUrl || null,
        videoProvider: ep.thetaVideoId ? 'theta' : 'direct',
      };
    });
  }

  async getEpisodeById(
    episodeId: string,
    language: string,
    userId?: string
  ): Promise<EpisodeDetail> {
    const episode = await prisma.episode.findUnique({
      where: { id: episodeId },
      include: {
        translations: {
          where: { language },
          take: 1,
        },
        series: {
          include: {
            translations: {
              where: { language },
              take: 1,
            },
          },
        },
      },
    });

    if (!episode) {
      throw new ApiError(404, 'Episode not found');
    }

    const translation = episode.translations[0];
    const seriesTranslation = episode.series.translations[0];

    let isUnlocked = episode.isFree;
    if (userId && !isUnlocked) {
      const unlocked = await prisma.unlockedEpisode.findUnique({
        where: {
          userId_episodeId: {
            userId,
            episodeId,
          },
        },
      });
      isUnlocked = !!unlocked;
    }

    const playbackInfo = await this.getPlaybackInfo(episode);

    // Find next episode
    const nextEpisode = await prisma.episode.findFirst({
      where: {
        seriesId: episode.seriesId,
        episodeNumber: episode.episodeNumber + 1,
      },
      select: { id: true },
    });

    return {
      id: episode.id,
      seriesId: episode.seriesId,
      episodeNumber: episode.episodeNumber,
      videoUrl: playbackInfo.url,
      videoProvider: playbackInfo.provider,
      durationSecs: episode.durationSecs,
      coinCost: episode.coinCost,
      isFree: episode.isFree,
      views: episode.views,
      title: translation?.title || null,
      subtitleUrl: translation?.subtitleUrl || null,
      seriesTitle: seriesTranslation?.title || 'Untitled',
      isUnlocked,
      nextEpisodeId: nextEpisode?.id || null,
    };
  }
}

const contentService = new ContentService();

export default contentService;

