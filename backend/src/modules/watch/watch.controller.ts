import { Request, Response } from 'express';
import watchService from './watch.service';
import { asyncHandler } from '../../utils/asyncHandler';

export class WatchController {
  trackWatch = asyncHandler(async (req: Request, res: Response) => {
    const result = await watchService.trackWatch(req.body);
    res.json(result);
  });

  unlockEpisode = asyncHandler(async (req: Request, res: Response) => {
    const result = await watchService.unlockEpisode(req.body);
    res.json(result);
  });

  getPlayUrl = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const { userId } = req.query as { userId: string };
    const url = await watchService.getPlayUrl(id, userId);
    res.json({ videoUrl: url });
  });
}

const watchController = new WatchController();

export default watchController;

