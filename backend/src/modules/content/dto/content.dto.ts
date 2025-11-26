import { z } from 'zod';

const supportedLanguages = ['fa', 'tr', 'ar', 'en'] as const;

export const getSeriesQuerySchema = z.object({
  query: z.object({
    language: z.enum(supportedLanguages).default('en'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    genre: z.string().optional(),
    country: z.string().optional(),
    featured: z.coerce.boolean().optional(),
  }),
});

export const getSeriesByIdParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({
    language: z.enum(supportedLanguages).default('en'),
  }),
});

export const getEpisodesParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({
    language: z.enum(supportedLanguages).default('en'),
  }),
});

export const getEpisodeByIdParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({
    language: z.enum(supportedLanguages).default('en'),
    userId: z.string().uuid().optional(),
  }),
});

