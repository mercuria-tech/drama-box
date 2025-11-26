import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import contentRoutes from '../modules/content/content.routes';
import watchRoutes from '../modules/watch/watch.routes';
import monetizationRoutes from '../modules/monetization/monetization.routes';
import cryptoRoutes from '../modules/crypto/crypto.routes';
import profileRoutes from '../modules/profile/profile.routes';
import referralRoutes from '../modules/referral/referral.routes';
import adminRoutes from '../modules/admin/admin.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/', contentRoutes);
router.use('/', watchRoutes);
router.use('/', monetizationRoutes);
router.use('/', cryptoRoutes);
router.use('/', profileRoutes);
router.use('/referrals', referralRoutes);

export default router;

