export type PaymentMethod = 'zarinpal' | 'iyzico' | 'stripe' | 'crypto';

export interface PaymentRequest {
  userId: string;
  amount: number; // in minor units (cents/rials/etc)
  currency: string;
  countryCode: string;
  paymentMethod: PaymentMethod;
  description: string;
  callbackUrl?: string;
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  paymentUrl?: string;
  error?: string;
}

