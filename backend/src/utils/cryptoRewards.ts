// Crypto reward rates per minute (USDT) - from PRD
const REWARD_RATES = {
  IR: { free: 0.008, basic: 0.012, premium: 0.015 },
  TR: { free: 0.005, basic: 0.008, premium: 0.010 },
  SA: { free: 0.004, basic: 0.006, premium: 0.008 },
  AE: { free: 0.004, basic: 0.006, premium: 0.008 },
  EG: { free: 0.010, basic: 0.015, premium: 0.018 },
} as const;

// Daily caps in USDT - from PRD
const DAILY_CAPS = {
  free: 0.5,
  basic: 1.0,
  premium: 2.0,
} as const;

type CountryCode = keyof typeof REWARD_RATES;
type SubscriptionTier = keyof typeof DAILY_CAPS;

export function getRewardRatePerMinute(
  countryCode: string,
  subscriptionTier: string
): number {
  const country = countryCode as CountryCode;
  const tier = subscriptionTier as SubscriptionTier;

  if (!REWARD_RATES[country] || !DAILY_CAPS[tier]) {
    // Default to Iran free tier if invalid
    return REWARD_RATES.IR.free;
  }

  return REWARD_RATES[country][tier];
}

export function getDailyCap(subscriptionTier: string): number {
  const tier = subscriptionTier as SubscriptionTier;
  return DAILY_CAPS[tier] || DAILY_CAPS.free;
}

export function calculateCryptoReward(
  watchSeconds: number,
  countryCode: string,
  subscriptionTier: string
): number {
  const ratePerMinute = getRewardRatePerMinute(countryCode, subscriptionTier);
  const minutes = watchSeconds / 60;
  return Number((ratePerMinute * minutes).toFixed(8));
}

