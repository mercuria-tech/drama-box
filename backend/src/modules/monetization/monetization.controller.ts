import { Request, Response } from 'express';
import monetizationService from './monetization.service';
import { asyncHandler } from '../../utils/asyncHandler';

export class MonetizationController {
  getCoinPackages = asyncHandler(async (req: Request, res: Response) => {
    const { country } = req.query as { country: string };
    const packages = await monetizationService.getCoinPackages(country);
    res.json(packages);
  });

  getSubscriptionPlans = asyncHandler(async (req: Request, res: Response) => {
    const { country } = req.query as { country: string };
    const plans = await monetizationService.getSubscriptionPlans(country);
    res.json(plans);
  });

  purchaseCoins = asyncHandler(async (req: Request, res: Response) => {
    const result = await monetizationService.purchaseCoins(req.body);
    res.json(result);
  });

  subscribe = asyncHandler(async (req: Request, res: Response) => {
    const result = await monetizationService.subscribe(req.body);
    res.json(result);
  });
}

const monetizationController = new MonetizationController();

export default monetizationController;

