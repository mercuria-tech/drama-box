import { PrismaClient } from '../../src/generated/prisma';

const prisma = new PrismaClient();

// Regional pricing from PRD
const coinPackages = [
  // Iran (IRR)
  { countryCode: 'IR', coins: 100, priceMinor: 50000, currency: 'IRR' },
  { countryCode: 'IR', coins: 500, priceMinor: 240000, currency: 'IRR' },
  { countryCode: 'IR', coins: 1000, priceMinor: 450000, currency: 'IRR' },
  // Turkey (TRY)
  { countryCode: 'TR', coins: 100, priceMinor: 3999, currency: 'TRY' },
  { countryCode: 'TR', coins: 500, priceMinor: 19000, currency: 'TRY' },
  { countryCode: 'TR', coins: 1000, priceMinor: 36000, currency: 'TRY' },
  // Saudi Arabia (SAR)
  { countryCode: 'SA', coins: 100, priceMinor: 999, currency: 'SAR' },
  { countryCode: 'SA', coins: 500, priceMinor: 4800, currency: 'SAR' },
  { countryCode: 'SA', coins: 1000, priceMinor: 9000, currency: 'SAR' },
  // UAE (AED)
  { countryCode: 'AE', coins: 100, priceMinor: 999, currency: 'AED' },
  { countryCode: 'AE', coins: 500, priceMinor: 4800, currency: 'AED' },
  { countryCode: 'AE', coins: 1000, priceMinor: 9000, currency: 'AED' },
  // Egypt (EGP)
  { countryCode: 'EG', coins: 100, priceMinor: 7900, currency: 'EGP' },
  { countryCode: 'EG', coins: 500, priceMinor: 37500, currency: 'EGP' },
  { countryCode: 'EG', coins: 1000, priceMinor: 70000, currency: 'EGP' },
];

const subscriptionPlans = [
  // Iran
  { countryCode: 'IR', name: 'Basic Plan', tier: 'basic', priceMinor: 4990000, currency: 'IRR', durationDays: 30 },
  { countryCode: 'IR', name: 'Premium Plan', tier: 'premium', priceMinor: 9990000, currency: 'IRR', durationDays: 30 },
  // Turkey
  { countryCode: 'TR', name: 'Basic Plan', tier: 'basic', priceMinor: 3999, currency: 'TRY', durationDays: 30 },
  { countryCode: 'TR', name: 'Premium Plan', tier: 'premium', priceMinor: 7999, currency: 'TRY', durationDays: 30 },
  // Saudi Arabia
  { countryCode: 'SA', name: 'Basic Plan', tier: 'basic', priceMinor: 2900, currency: 'SAR', durationDays: 30 },
  { countryCode: 'SA', name: 'Premium Plan', tier: 'premium', priceMinor: 4900, currency: 'SAR', durationDays: 30 },
  // UAE
  { countryCode: 'AE', name: 'Basic Plan', tier: 'basic', priceMinor: 2900, currency: 'AED', durationDays: 30 },
  { countryCode: 'AE', name: 'Premium Plan', tier: 'premium', priceMinor: 4900, currency: 'AED', durationDays: 30 },
  // Egypt
  { countryCode: 'EG', name: 'Basic Plan', tier: 'basic', priceMinor: 29000, currency: 'EGP', durationDays: 30 },
  { countryCode: 'EG', name: 'Premium Plan', tier: 'premium', priceMinor: 49000, currency: 'EGP', durationDays: 30 },
];

async function main() {
  console.log('🌱 Seeding monetization data...');

  // Clear existing
  await prisma.subscriptionPlan.deleteMany();
  await prisma.coinPackage.deleteMany();

  // Create coin packages
  for (const pkg of coinPackages) {
    await prisma.coinPackage.create({ data: pkg });
  }
  console.log(`✅ Created ${coinPackages.length} coin packages`);

  // Create subscription plans
  for (const plan of subscriptionPlans) {
    await prisma.subscriptionPlan.create({ data: plan });
  }
  console.log(`✅ Created ${subscriptionPlans.length} subscription plans`);

  console.log('✨ Monetization seed completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

