import { Request, Response } from 'express';
import profileService from './profile.service';
import { asyncHandler } from '../../utils/asyncHandler';

export class ProfileController {
  getProfile = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const profile = await profileService.getProfile(userId);
    res.json(profile);
  });

  updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const updated = await profileService.updateProfile(userId, req.body);
    res.json(updated);
  });

  getWatchHistory = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const history = await profileService.getWatchHistory(userId);
    res.json(history);
  });

  getStats = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const stats = await profileService.getStats(userId);
    res.json(stats);
  });
}

const profileController = new ProfileController();

export default profileController;

