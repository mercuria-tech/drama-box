# DramaBox Backend API

Backend API for DramaBox + Crypto Rewards Streaming Platform.

## Tech Stack

- **Runtime:** Node.js 20+ with TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL 14+ with Prisma ORM
- **Cache:** Redis 7+
- **Authentication:** JWT (access + refresh tokens)
- **Blockchain:** Polygon L2 (USDT rewards)
- **Payment Gateways:** Zarinpal (IR), iyzico (TR), Stripe (International)

## Project Structure

```
backend/
├── src/
│   ├── config/          # Environment configuration
│   ├── db/              # Database client
│   ├── middleware/      # Express middleware
│   ├── modules/         # Feature modules
│   │   ├── auth/        # Authentication
│   │   ├── content/     # Series & episodes
│   │   ├── watch/       # Watch tracking & rewards
│   │   ├── monetization/# Coins & subscriptions
│   │   ├── payments/    # Payment gateways
│   │   ├── crypto/      # Crypto claims
│   │   └── profile/     # User profile
│   ├── routes/          # API routes
│   ├── utils/           # Utilities
│   └── tests/           # Test setup
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seeds/           # Seed scripts
└── docker/              # Docker configuration
```

## Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- Redis 7+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Copy environment file:
```bash
cp env.example .env
```

3. Update `.env` with your configuration:
- Database URL
- JWT secrets
- Payment gateway keys
- Wallet encryption key

4. Start Docker services (Postgres + Redis):
```bash
cd ../docker
docker-compose up -d
```

5. Run database migrations:
```bash
npm run prisma:migrate
```

6. Generate Prisma client:
```bash
npm run prisma:generate
```

7. Seed database (optional):
```bash
npm run prisma:seed
```

## Development

Start development server:
```bash
npm run dev
```

The API will be available at `http://localhost:4000`

## Build

Build for production:
```bash
npm run build
```

Start production server:
```bash
npm start
```

## Testing

Run tests:
```bash
npm test
```

Watch mode:
```bash
npm run test:watch
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh-token` - Refresh access token

### Content
- `GET /api/v1/series` - List series (paginated)
- `GET /api/v1/series/:id` - Get series details
- `GET /api/v1/series/:id/episodes` - Get episodes
- `GET /api/v1/episodes/:id` - Get episode details

### Watch & Earn
- `POST /api/v1/episodes/:id/watch` - Track watch time
- `POST /api/v1/episodes/:id/unlock` - Unlock episode
- `GET /api/v1/episodes/:id/play` - Get play URL

### Monetization
- `GET /api/v1/coins/packages?country=IR` - Get coin packages
- `POST /api/v1/coins/purchase` - Purchase coins
- `GET /api/v1/subscription/plans?country=IR` - Get subscription plans
- `POST /api/v1/subscription/subscribe` - Subscribe

### Crypto
- `GET /api/v1/crypto/balance/:userId` - Get USDT balance
- `POST /api/v1/crypto/claim` - Claim USDT rewards
- `GET /api/v1/crypto/history/:userId` - Transaction history

### Profile
- `GET /api/v1/profile/:userId` - Get user profile
- `PUT /api/v1/profile/:userId` - Update profile
- `GET /api/v1/profile/:userId/history` - Watch history
- `GET /api/v1/profile/:userId/stats` - User stats

## Database Schema

See `prisma/schema.prisma` for full schema definition.

Key models:
- `User` - User accounts with wallet addresses
- `Series` - Drama series with translations
- `Episode` - Episodes with video URLs
- `WatchHistory` - Watch tracking and earnings
- `Transaction` - All financial transactions
- `CoinPackage` - Regional coin packages
- `SubscriptionPlan` - Subscription tiers

## Environment Variables

See `env.example` for all required environment variables.

## License

ISC

