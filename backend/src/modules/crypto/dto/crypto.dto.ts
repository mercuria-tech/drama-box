import { z } from 'zod';

export const getBalanceParamsSchema = z.object({
  params: z.object({
    userId: z.string().uuid(),
  }),
});

export const claimCryptoSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    amount: z.number().positive().min(1.0),
  }),
});

export const getHistoryParamsSchema = z.object({
  params: z.object({
    userId: z.string().uuid(),
  }),
});

