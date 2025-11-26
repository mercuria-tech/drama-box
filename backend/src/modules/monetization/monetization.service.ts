import { Prisma } from '../../generated/prisma/client';
const { Decimal } = Prisma;
import prisma from '../../db/prisma';
import type { CoinPackage as PrismaCoinPackage, SubscriptionPlan as PrismaSubscriptionPlan } from '../../generated/prisma/client';
import { ApiError } from '../../middleware/errorHandler';
import type {
  CoinPackage,
  SubscriptionPlan,
  PurchaseCoinsInput,
  SubscribeInput,
  PaymentResult,
} from './types/monetization.types';
import { processPayment } from '../payments/payment.service';

export class MonetizationService {
  async getCoinPackages(countryCode: string): Promise<CoinPackage[]> {
    const packages = await prisma.coinPackage.findMany({
      where: { countryCode },
      orderBy: { coins: 'asc' },
    });

    return packages.map((pkg: PrismaCoinPackage): CoinPackage => ({
      id: pkg.id,
      countryCode: pkg.countryCode,
      coins: pkg.coins,
      priceMinor: pkg.priceMinor,
      currency: pkg.currency,
      priceDisplay: this.formatPrice(pkg.priceMinor, pkg.currency),
    }));
  }

  async getSubscriptionPlans(countryCode: string): Promise<SubscriptionPlan[]> {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { countryCode },
      orderBy: { priceMinor: 'asc' },
    });

    return plans.map((plan: PrismaSubscriptionPlan): SubscriptionPlan => ({
      id: plan.id,
      countryCode: plan.countryCode,
      name: plan.name,
      tier: plan.tier as 'basic' | 'premium',
      priceMinor: plan.priceMinor,
      currency: plan.currency,
      durationDays: plan.durationDays,
      priceDisplay: this.formatPrice(plan.priceMinor, plan.currency),
    }));
  }

  async purchaseCoins(payload: PurchaseCoinsInput): Promise<PaymentResult> {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const coinPackage = await prisma.coinPackage.findUnique({
      where: { id: payload.packageId },
    });

    if (!coinPackage) {
      throw new ApiError(404, 'Coin package not found');
    }

    if (coinPackage.countryCode !== user.countryCode) {
      throw new ApiError(400, 'Package not available for your country');
    }

    // Process payment
    const paymentResult = await processPayment({
      userId: payload.userId,
      amount: coinPackage.priceMinor,
      currency: coinPackage.currency,
      countryCode: user.countryCode,
      paymentMethod: payload.paymentMethod,
      description: `Purchase ${coinPackage.coins} coins`,
    });

    if (!paymentResult.success) {
      return paymentResult;
    }

    // Add coins to user account
    await prisma.$transaction([
      prisma.user.update({
        where: { id: payload.userId },
        data: {
          coinsBalance: {
            increment: coinPackage.coins,
          },
        },
      }),
      prisma.transaction.create({
        data: {
          userId: payload.userId,
          type: 'purchase',
          amount: new Decimal(coinPackage.coins),
          currency: 'coins',
          description: `Purchased ${coinPackage.coins} coins`,
          txHash: paymentResult.transactionId ?? null,
        },
      }),
    ]);

    const response: PaymentResult = {
      success: true,
      coinsAdded: coinPackage.coins,
    };
    if (paymentResult.transactionId) {
      response.transactionId = paymentResult.transactionId;
    }
    return response;
  }

  async subscribe(payload: SubscribeInput): Promise<PaymentResult> {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: payload.planId },
    });

    if (!plan) {
      throw new ApiError(404, 'Subscription plan not found');
    }

    if (plan.countryCode !== user.countryCode) {
      throw new ApiError(400, 'Plan not available for your country');
    }

    // Process payment
    const paymentResult = await processPayment({
      userId: payload.userId,
      amount: plan.priceMinor,
      currency: plan.currency,
      countryCode: user.countryCode,
      paymentMethod: payload.paymentMethod,
      description: `Subscribe to ${plan.name}`,
    });

    if (!paymentResult.success) {
      return paymentResult;
    }

    // Calculate expiration date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + plan.durationDays);

    // Activate subscription
    await prisma.$transaction([
      prisma.user.update({
        where: { id: payload.userId },
        data: {
          subscriptionTier: plan.tier,
          subscriptionExpires: expiresAt,
        },
      }),
      prisma.transaction.create({
        data: {
          userId: payload.userId,
          type: 'purchase',
          amount: new Decimal(plan.priceMinor),
          currency: plan.currency,
          description: `Subscribed to ${plan.name}`,
          txHash: paymentResult.transactionId ?? null,
        },
      }),
    ]);

    const response: PaymentResult = {
      success: true,
      subscriptionActivated: true,
      expiresAt,
    };
    if (paymentResult.transactionId) {
      response.transactionId = paymentResult.transactionId;
    }
    return response;
  }

  private formatPrice(priceMinor: number, currency: string): string {
    // Convert minor units to major units
    const major = priceMinor / 100;
    return `${major.toFixed(2)} ${currency}`;
  }
}

const monetizationService = new MonetizationService();

export default monetizationService;

