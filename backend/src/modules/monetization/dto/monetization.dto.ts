import { z } from 'zod';

export const getCoinPackagesQuerySchema = z.object({
  query: z.object({
    country: z.string().length(2),
  }),
});

export const getSubscriptionPlansQuerySchema = z.object({
  query: z.object({
    country: z.string().length(2),
  }),
});

export const purchaseCoinsSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    packageId: z.string().uuid(),
    paymentMethod: z.enum(['zarinpal', 'iyzico', 'stripe', 'crypto']),
  }),
});

export const subscribeSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    planId: z.string().uuid(),
    paymentMethod: z.enum(['zarinpal', 'iyzico', 'stripe', 'crypto']),
  }),
});

