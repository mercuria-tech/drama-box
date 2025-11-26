import { Router } from 'express';
import adminController from './admin.controller';
import { adminAuthMiddleware } from '../../../middleware/adminAuth';

const router = Router();

// ============ AUTHENTICATION (PUBLIC) ============

router.post('/login', adminController.login);

// All other routes require admin authentication
router.use(adminAuthMiddleware);

// ============ SERIES MANAGEMENT ============

router.post('/series', adminController.createSeries);
router.get('/series', adminController.listSeries);
router.get('/series/:id', adminController.getSeries);
router.put('/series/:id', adminController.updateSeries);
router.delete('/series/:id', adminController.deleteSeries);

// ============ EPISODE MANAGEMENT ============

router.post('/episodes', adminController.createEpisode);
router.get('/series/:seriesId/episodes', adminController.listEpisodes);
router.get('/episodes/:id', adminController.getEpisode);
router.put('/episodes/:id', adminController.updateEpisode);
router.delete('/episodes/:id', adminController.deleteEpisode);

// ============ ANALYTICS ============

router.get('/analytics/overview', adminController.getOverviewAnalytics);
router.get('/analytics/watch', adminController.getWatchAnalytics);
router.get('/analytics/revenue', adminController.getRevenueAnalytics);

// ============ USER MANAGEMENT ============

router.get('/users', adminController.listUsers);
router.get('/users/:userId', adminController.getUserDetail);
router.put('/users/:userId/status', adminController.updateUserStatus);
router.get('/users/:userId/watch-history', adminController.getUserWatchHistory);

export default router;
