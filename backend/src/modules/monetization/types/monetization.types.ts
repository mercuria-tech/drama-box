export interface CoinPackage {
  id: string;
  countryCode: string;
  coins: number;
  priceMinor: number;
  currency: string;
  priceDisplay: string;
}

export interface SubscriptionPlan {
  id: string;
  countryCode: string;
  name: string;
  tier: 'basic' | 'premium';
  priceMinor: number;
  currency: string;
  durationDays: number;
  priceDisplay: string;
}

export interface PurchaseCoinsInput {
  userId: string;
  packageId: string;
  paymentMethod: 'zarinpal' | 'iyzico' | 'stripe' | 'crypto';
}

export interface SubscribeInput {
  userId: string;
  planId: string;
  paymentMethod: 'zarinpal' | 'iyzico' | 'stripe' | 'crypto';
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  paymentUrl?: string;
  coinsAdded?: number;
  subscriptionActivated?: boolean;
  expiresAt?: Date;
}

