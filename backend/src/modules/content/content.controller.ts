import { Request, Response } from 'express';
import contentService from './content.service';
import { asyncHandler } from '../../utils/asyncHandler';

export class ContentController {
  getSeries = asyncHandler(async (req: Request, res: Response) => {
    const { language, page, limit, genre, country, featured } = req.query as unknown as {
      language: string;
      page: number;
      limit: number;
      genre?: string;
      country?: string;
      featured?: boolean;
    };
    const filters: { genre?: string; country?: string; featured?: boolean } = {};
    if (genre) filters.genre = genre;
    if (country) filters.country = country;
    if (featured !== undefined) filters.featured = featured;
    const result = await contentService.getSeries(language ?? 'en', page, limit, filters);
    res.json(result);
  });

  getSeriesById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const { language } = req.query as { language?: string };
    const result = await contentService.getSeriesById(id, language ?? 'en');
    res.json(result);
  });

  getSeriesEpisodes = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const { language } = req.query as { language?: string };
    const result = await contentService.getSeriesEpisodes(id, language ?? 'en');
    res.json(result);
  });

  getEpisodeById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const { language, userId } = req.query as { language?: string; userId?: string };
    const result = await contentService.getEpisodeById(id, language ?? 'en', userId);
    res.json(result);
  });
}

const contentController = new ContentController();

export default contentController;

