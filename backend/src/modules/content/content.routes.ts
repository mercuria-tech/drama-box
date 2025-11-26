import { Router } from 'express';
import contentController from './content.controller';
import { validateRequest } from '../../middleware/validateRequest';
import {
  getSeriesQuerySchema,
  getSeriesByIdParamsSchema,
  getEpisodesParamsSchema,
  getEpisodeByIdParamsSchema,
} from './dto/content.dto';

const router = Router();

router.get(
  '/series',
  validateRequest(getSeriesQuerySchema),
  contentController.getSeries
);

router.get(
  '/series/:id',
  validateRequest(getSeriesByIdParamsSchema),
  contentController.getSeriesById
);

router.get(
  '/series/:id/episodes',
  validateRequest(getEpisodesParamsSchema),
  contentController.getSeriesEpisodes
);

router.get(
  '/episodes/:id',
  validateRequest(getEpisodeByIdParamsSchema),
  contentController.getEpisodeById
);

export default router;

