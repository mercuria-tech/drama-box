import { Router } from 'express';
import monetizationController from './monetization.controller';
import { validateRequest } from '../../middleware/validateRequest';
import {
  getCoinPackagesQuerySchema,
  getSubscriptionPlansQuerySchema,
  purchaseCoinsSchema,
  subscribeSchema,
} from './dto/monetization.dto';

const router = Router();

router.get(
  '/coins/packages',
  validateRequest(getCoinPackagesQuerySchema),
  monetizationController.getCoinPackages
);

router.get(
  '/subscription/plans',
  validateRequest(getSubscriptionPlansQuerySchema),
  monetizationController.getSubscriptionPlans
);

router.post(
  '/coins/purchase',
  validateRequest(purchaseCoinsSchema),
  monetizationController.purchaseCoins
);

router.post(
  '/subscription/subscribe',
  validateRequest(subscribeSchema),
  monetizationController.subscribe
);

export default router;

