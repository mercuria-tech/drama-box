import { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '../../../utils/asyncHandler';
import adminService from './admin.service';
import {
  adminLoginDtoSchema,
  createSeriesDtoSchema,
  updateSeriesDtoSchema,
  createEpisodeDtoSchema,
  updateEpisodeDtoSchema,
  analyticsQuerySchema,
  userStatusUpdateDtoSchema,
  userListQuerySchema,
} from './admin.dto';

export class AdminController {
  // ============ AUTHENTICATION ============

  login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = adminLoginDtoSchema.parse(req.body);

    const result = await adminService.login(email, password);

    res.json({
      success: true,
      data: result,
    });
  });

  // ============ SERIES MANAGEMENT ============

  createSeries = asyncHandler(async (req: Request, res: Response) => {
    const data = createSeriesDtoSchema.parse(req.body);
    const series = await adminService.createSeries(data);

    res.status(201).json({
      success: true,
      data: series,
    });
  });

  getSeries = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const series = await adminService.getSeries(id);

    res.json({
      success: true,
      data: series,
    });
  });

  listSeries = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;

    const result = await adminService.listSeries(page, limit);

    res.json({
      success: true,
      data: result,
    });
  });

  updateSeries = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const data = updateSeriesDtoSchema.parse(req.body);

    const series = await adminService.updateSeries(id, data);

    res.json({
      success: true,
      data: series,
    });
  });

  deleteSeries = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await adminService.deleteSeries(id);

    res.json({
      success: true,
      data: result,
    });
  });

  // ============ EPISODE MANAGEMENT ============

  createEpisode = asyncHandler(async (req: Request, res: Response) => {
    const data = createEpisodeDtoSchema.parse(req.body);
    const episode = await adminService.createEpisode(data);

    res.status(201).json({
      success: true,
      data: episode,
    });
  });

  getEpisode = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const episode = await adminService.getEpisode(id);

    res.json({
      success: true,
      data: episode,
    });
  });

  listEpisodes = asyncHandler(async (req: Request, res: Response) => {
    const { seriesId } = req.params;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;

    const result = await adminService.listEpisodes(seriesId, page, limit);

    res.json({
      success: true,
      data: result,
    });
  });

  updateEpisode = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const data = updateEpisodeDtoSchema.parse(req.body);

    const episode = await adminService.updateEpisode(id, data);

    res.json({
      success: true,
      data: episode,
    });
  });

  deleteEpisode = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await adminService.deleteEpisode(id);

    res.json({
      success: true,
      data: result,
    });
  });

  // ============ ANALYTICS ============

  getOverviewAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const query = analyticsQuerySchema.parse(req.query);

    const result = await adminService.getOverviewAnalytics(query.startDate, query.endDate);

    res.json({
      success: true,
      data: result,
    });
  });

  getWatchAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const query = analyticsQuerySchema.parse(req.query);

    const result = await adminService.getWatchAnalytics(query.startDate, query.endDate);

    res.json({
      success: true,
      data: result,
    });
  });

  getRevenueAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const query = analyticsQuerySchema.parse(req.query);

    const result = await adminService.getRevenueAnalytics(query.startDate, query.endDate);

    res.json({
      success: true,
      data: result,
    });
  });

  // ============ USER MANAGEMENT ============

  listUsers = asyncHandler(async (req: Request, res: Response) => {
    const query = userListQuerySchema.parse(req.query);
    const result = await adminService.listUsers(query);

    res.json({
      success: true,
      data: result,
    });
  });

  getUserDetail = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params;
    const user = await adminService.getUserDetail(userId);

    res.json({
      success: true,
      data: user,
    });
  });

  updateUserStatus = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params;
    const data = userStatusUpdateDtoSchema.parse(req.body);

    const user = await adminService.updateUserStatus(userId, data);

    res.json({
      success: true,
      data: user,
    });
  });

  getUserWatchHistory = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;

    const result = await adminService.getUserWatchHistory(userId, page, limit);

    res.json({
      success: true,
      data: result,
    });
  });
}

const adminController = new AdminController();

export default adminController;
