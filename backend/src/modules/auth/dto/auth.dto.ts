import { z } from 'zod';

const supportedCountries = ['IR', 'TR', 'SA', 'AE', 'EG'] as const;
const supportedLanguages = ['fa', 'tr', 'ar', 'en'] as const;

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    phone: z.string().min(6).max(20).optional(),
    password: z
      .string()
      .min(8)
      .regex(/[A-Z]/, 'Password must include an uppercase letter')
      .regex(/[a-z]/, 'Password must include a lowercase letter')
      .regex(/[0-9]/, 'Password must include a digit'),
    countryCode: z.enum(supportedCountries),
    language: z.enum(supportedLanguages),
    deviceId: z.string().min(4),
    fingerprint: z.string().min(10).optional(),
    referralCode: z.string().length(8).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    deviceId: z.string().min(4),
    fingerprint: z.string().min(10).optional(),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(10),
    deviceId: z.string().min(4),
  }),
});

