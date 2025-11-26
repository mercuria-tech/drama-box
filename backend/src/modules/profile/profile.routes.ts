import { Router } from 'express';
import profileController from './profile.controller';
import { validateRequest } from '../../middleware/validateRequest';
import { z } from 'zod';

const router = Router();

const userIdParamsSchema = z.object({
  params: z.object({
    userId: z.string().uuid(),
  }),
});

const updateProfileSchema = z.object({
  params: z.object({
    userId: z.string().uuid(),
  }),
  body: z.object({
    phone: z.string().optional(),
    language: z.enum(['fa', 'tr', 'ar', 'en']).optional(),
  }),
});

router.get(
  '/profile/:userId',
  validateRequest(userIdParamsSchema),
  profileController.getProfile
);

router.put(
  '/profile/:userId',
  validateRequest(updateProfileSchema),
  profileController.updateProfile
);

router.get(
  '/profile/:userId/history',
  validateRequest(userIdParamsSchema),
  profileController.getWatchHistory
);

router.get(
  '/profile/:userId/stats',
  validateRequest(userIdParamsSchema),
  profileController.getStats
);

export default router;

