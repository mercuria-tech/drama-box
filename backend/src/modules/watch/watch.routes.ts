import { Router } from 'express';
import watchController from './watch.controller';
import { validateRequest } from '../../middleware/validateRequest';
import {
  watchTrackingSchema,
  unlockEpisodeSchema,
  getPlayUrlParamsSchema,
} from './dto/watch.dto';

const router = Router();

router.post(
  '/episodes/:id/watch',
  validateRequest(watchTrackingSchema),
  watchController.trackWatch
);

router.post(
  '/episodes/:id/unlock',
  validateRequest(unlockEpisodeSchema),
  watchController.unlockEpisode
);

router.get(
  '/episodes/:id/play',
  validateRequest(getPlayUrlParamsSchema),
  watchController.getPlayUrl
);

export default router;

