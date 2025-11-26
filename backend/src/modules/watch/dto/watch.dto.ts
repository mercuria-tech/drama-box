import { z } from 'zod';

export const watchTrackingSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    episodeId: z.string().uuid(),
    watchSeconds: z.number().int().min(0).max(3600),
    currentPosition: z.number().int().min(0),
  }),
});

export const unlockEpisodeSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    episodeId: z.string().uuid(),
  }),
});

export const getPlayUrlParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({
    userId: z.string().uuid(),
  }),
});

