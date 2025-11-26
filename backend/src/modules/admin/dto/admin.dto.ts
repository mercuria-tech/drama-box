import { z } from 'zod';

// Admin DTOs for API validation

// ============ AUTHENTICATION ============

export const adminLoginDtoSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type AdminLoginDto = z.infer<typeof adminLoginDtoSchema>;

// ============ SERIES MANAGEMENT ============

export const createSeriesDtoSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().min(1).max(5000),
  genre: z.enum(['drama', 'comedy', 'thriller', 'romance', 'action', 'documentary']),
  coverImageUrl: z.string().url(),
  language: z.enum(['fa', 'en', 'ar', 'tr']),
  releaseDate: z.coerce.date(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

export type CreateSeriesDto = z.infer<typeof createSeriesDtoSchema>;

export const updateSeriesDtoSchema = createSeriesDtoSchema.partial();

export type UpdateSeriesDto = z.infer<typeof updateSeriesDtoSchema>;

// ============ EPISODE MANAGEMENT ============

export const createEpisodeDtoSchema = z.object({
  seriesId: z.string().uuid(),
  episodeNumber: z.number().int().positive(),
  title: z.string().min(1).max(255),
  description: z.string().min(1).max(5000),
  videoUrl: z.string().url(),
  thetaVideoId: z.string().optional(),
  durationSecs: z.number().int().positive(),
  unlockCost: z.number().nonnegative().default(0),
  isFree: z.boolean().default(false),
  releaseDate: z.coerce.date(),
});

export type CreateEpisodeDto = z.infer<typeof createEpisodeDtoSchema>;

export const updateEpisodeDtoSchema = createEpisodeDtoSchema.partial();

export type UpdateEpisodeDto = z.infer<typeof updateEpisodeDtoSchema>;

// ============ ANALYTICS ============

export const analyticsQuerySchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  granularity: z.enum(['daily', 'weekly', 'monthly']).default('daily'),
});

export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;

// ============ USER MANAGEMENT ============

export const userStatusUpdateDtoSchema = z.object({
  status: z.enum(['active', 'suspended', 'banned']),
  reason: z.string().optional(),
});

export type UserStatusUpdateDto = z.infer<typeof userStatusUpdateDtoSchema>;

export const userListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(['createdAt', 'cryptoBalance', 'coinsBalance']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
  status: z.enum(['active', 'suspended', 'banned']).optional(),
});

export type UserListQuery = z.infer<typeof userListQuerySchema>;
