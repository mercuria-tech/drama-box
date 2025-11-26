import type { Request, Response } from 'express';
import referralService from './referral.service';

class ReferralController {
  async getReferralStats(req: Request, res: Response) {
    const userId = req.params.userId;
    const stats = await referralService.getReferralStats(userId);
    return res.json(stats);
  }
}

export default new ReferralController();

