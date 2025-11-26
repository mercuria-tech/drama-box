import { Router } from 'express';
import referralController from './referral.controller';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.get('/:userId', asyncHandler((req, res) => referralController.getReferralStats(req, res)));

export default router;

