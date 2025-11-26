# PROJECT REQUIREMENTS DOCUMENT (PRD)

## DramaBox + Blockchain Streaming Platform

**Version:** 1.0  
**Target Markets:** Iran (Farsi), Turkey (Turkish), Arab Countries (Arabic)  
**Timeline:** 12 weeks to MVP  
**Budget:** $150,000-250,000

---

## 1. PROJECT OVERVIEW

### What We're Building

A mobile-first streaming app for short-form vertical dramas (10-15 min episodes) where users earn cryptocurrency (USDT) while watching. Think: **DramaBox + Crypto Rewards**.

### Core Value Proposition

- Watch drama series in Farsi/Turkish/Arabic
- Earn USDT cryptocurrency while watching
- Use coins or crypto to unlock episodes
- Subscribe for unlimited access

### Target Users

- Age: 18-45
- Location: Iran → Turkey → Arab Countries
- Mobile-first audience
- Interested in drama content + crypto earnings

---

## 2. TECHNOLOGY STACK

### Frontend (Mobile App)

```text
Framework: React Native 0.72+
Language: TypeScript
Libraries:
- React Navigation (navigation)
- Redux Toolkit (state management)
- react-native-video (video player)
- Axios (API calls)
- ethers.js (blockchain)
- i18next (multi-language)
- AsyncStorage (local storage)
```

### Backend

```text
Option A (Recommended): Node.js + Express
- TypeScript
- PostgreSQL 14+
- Redis 7+
- JWT authentication

Option B: Python + FastAPI
- Python 3.11+
- PostgreSQL 14+
- Redis 7+
- JWT authentication
```

### Video Infrastructure

```text
Recommended: Theta Video API
- Decentralized video delivery
- Built-in watch-to-earn
- $200-2000/month

Alternative: Wowza + CDN
- Traditional streaming
- More control, higher cost
```

### Blockchain

```text
Recommended: Polygon (Ethereum L2)
- Low gas fees
- Fast transactions
- RPC: Alchemy or Infura
- Tokens: USDT (rewards)
```

### Hosting

```text
AWS or Google Cloud
- Docker containers
- PostgreSQL (managed)
- Redis (managed)
- Load balancer
```

---

## 3. DATABASE SCHEMA

### Core Tables (PostgreSQL)

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    country_code VARCHAR(2) NOT NULL,  -- IR, TR, SA, AE, EG
    language VARCHAR(10) NOT NULL,     -- fa, tr, ar, en
    wallet_address VARCHAR(42) UNIQUE,
    coins_balance INTEGER DEFAULT 100, -- Welcome bonus
    crypto_balance DECIMAL(18,8) DEFAULT 0,
    subscription_tier VARCHAR(20) DEFAULT 'free',
    subscription_expires TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Series
CREATE TABLE series (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thumbnail_url VARCHAR(500) NOT NULL,
    production_country VARCHAR(2),
    total_episodes INTEGER NOT NULL,
    is_featured BOOLEAN DEFAULT false,
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Series Translations (Multi-language)
CREATE TABLE series_translations (
    series_id UUID REFERENCES series(id),
    language VARCHAR(10),              -- fa, tr, ar, en
    title VARCHAR(255) NOT NULL,
    description TEXT,
    genre VARCHAR(50),
    PRIMARY KEY (series_id, language)
);

-- Episodes
CREATE TABLE episodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    series_id UUID REFERENCES series(id),
    episode_number INTEGER NOT NULL,
    video_url VARCHAR(500) NOT NULL,
    duration_seconds INTEGER NOT NULL,
    coin_cost INTEGER DEFAULT 30,
    is_free BOOLEAN DEFAULT false,
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Episode Translations
CREATE TABLE episode_translations (
    episode_id UUID REFERENCES episodes(id),
    language VARCHAR(10),
    title VARCHAR(255),
    subtitle_url VARCHAR(500),
    PRIMARY KEY (episode_id, language)
);

-- Watch History
CREATE TABLE watch_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    episode_id UUID REFERENCES episodes(id),
    watch_seconds INTEGER,
    crypto_earned DECIMAL(18,8),
    watched_at TIMESTAMP DEFAULT NOW()
);

-- Unlocked Episodes
CREATE TABLE unlocked_episodes (
    user_id UUID REFERENCES users(id),
    episode_id UUID REFERENCES episodes(id),
    unlocked_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (user_id, episode_id)
);

-- Transactions
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    type VARCHAR(20),        -- purchase, spend, earn, claim
    amount DECIMAL(18,8),
    currency VARCHAR(10),    -- coins, USDT, IRR, TRY, SAR
    description TEXT,
    tx_hash VARCHAR(66),
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 4. API ENDPOINTS

### Authentication

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh-token
```

### Content

```
GET    /api/v1/series?language=fa&page=1&limit=20
GET    /api/v1/series/:id?language=fa
GET    /api/v1/series/:id/episodes?language=fa
GET    /api/v1/episodes/:id?language=fa&user_id=xxx
```

### Video Playback

```
GET    /api/v1/episodes/:id/play?user_id=xxx
POST   /api/v1/episodes/:id/watch
       Body: { user_id, watch_seconds, current_position }
POST   /api/v1/episodes/:id/unlock
       Body: { user_id }
```

### Monetization

```
GET    /api/v1/coins/packages?country=IR
POST   /api/v1/coins/purchase
       Body: { user_id, package_id, payment_method }
       
GET    /api/v1/subscription/plans?country=IR
POST   /api/v1/subscription/subscribe
       Body: { user_id, plan_id, payment_method }
```

### Crypto

```
GET    /api/v1/crypto/balance/:user_id
POST   /api/v1/crypto/claim
       Body: { user_id, amount }
GET    /api/v1/crypto/history/:user_id
```

### User Profile

```
GET    /api/v1/profile/:user_id
PUT    /api/v1/profile/:user_id
GET    /api/v1/profile/:user_id/history
```

---

## 5. KEY FEATURES TO BUILD

### Phase 1: MVP (Week 1-8)

**Authentication:**

- ✅ Email/phone registration
- ✅ Login with JWT
- ✅ Auto-generate crypto wallet
- ✅ Password reset

**Content Discovery:**

- ✅ Browse series (with filters)
- ✅ Series detail page
- ✅ Search functionality
- ✅ Featured content
- ✅ Multi-language support (Farsi, Turkish, Arabic, English)

**Video Player:**

- ✅ Vertical video playback
- ✅ Adaptive quality (360p-1080p)
- ✅ Resume from last position
- ✅ Subtitle support
- ✅ Next episode auto-play

**Watch & Earn:**

- ✅ Track watch time every 30 seconds
- ✅ Calculate crypto rewards (regional rates)
- ✅ Real-time earnings counter
- ✅ Anti-cheat measures

**Monetization:**

- ✅ Coin packages (regional pricing)
- ✅ Episode unlocking with coins
- ✅ Payment integration (at least 1 gateway per region)
- ✅ Basic subscription

**Crypto Rewards:**

- ✅ Claim USDT rewards
- ✅ Wallet balance display
- ✅ Transaction history
- ✅ Minimum claim amount ($1)

**User Profile:**

- ✅ Watch history
- ✅ Favorites
- ✅ Stats (watch time, earnings)

### Phase 2: Post-MVP (Week 9-12)

**Enhanced Features:**

- ✅ Referral system
- ✅ Push notifications
- ✅ Offline downloads (premium)
- ✅ Admin dashboard (basic)
- ✅ Analytics tracking

---

## 6. BUSINESS LOGIC

### Crypto Reward Rates (USDT per minute)

```javascript
const REWARD_RATES = {
  IR: { free: 0.008, basic: 0.012, premium: 0.015 },
  TR: { free: 0.005, basic: 0.008, premium: 0.010 },
  SA: { free: 0.004, basic: 0.006, premium: 0.008 },
  EG: { free: 0.010, basic: 0.015, premium: 0.018 }
};

const DAILY_CAPS = {
  free: 0.50,      // Max $0.50/day
  basic: 1.00,     // Max $1.00/day
  premium: 2.00    // Max $2.00/day
};
```

### Regional Pricing

**Iran (Farsi):**

```
Coins: 100 = 50,000 IRR (~$1)
Subscription: 499,000 IRR/month (~$10)
Episode Cost: 30 coins
```

**Turkey (Turkish):**

```
Coins: 100 = 39.99 TRY (~$1.20)
Subscription: 39.99 TRY/month (~$12)
Episode Cost: 30 coins
```

**Arab Countries (Arabic):**

```
Saudi: 100 coins = 9.99 SAR (~$2.70)
UAE: 100 coins = 9.99 AED (~$2.70)
Egypt: 100 coins = 79 EGP (~$2.50)
Subscription: 29-49 local currency/month
```

---

## 7. PAYMENT INTEGRATION

### Iranian Payment (Zarinpal)

```javascript
// Create payment
POST https://api.zarinpal.com/pg/v4/payment/request.json
Body: {
  merchant_id: "YOUR_ID",
  amount: 50000,  // Rials
  callback_url: "YOUR_CALLBACK",
  description: "خرید 100 سکه"
}

// Verify payment
POST https://api.zarinpal.com/pg/v4/payment/verify.json
Body: {
  merchant_id: "YOUR_ID",
  amount: 50000,
  authority: "AUTHORITY_FROM_CALLBACK"
}
```

### Turkish Payment (iyzico)

```javascript
const Iyzipay = require('iyzipay');

const payment = {
  price: '39.99',
  currency: 'TRY',
  callbackUrl: 'YOUR_CALLBACK'
};

iyzipay.checkoutFormInitialize.create(payment, callback);
```

### International (Stripe)

```javascript
const stripe = require('stripe')(SECRET_KEY);

const session = await stripe.checkout.sessions.create({
  payment_method_types: ['card'],
  line_items: [{
    price_data: {
      currency: 'usd',
      product_data: { name: '100 Coins' },
      unit_amount: 99  // $0.99
    },
    quantity: 1
  }],
  mode: 'payment',
  success_url: 'YOUR_SUCCESS_URL',
  cancel_url: 'YOUR_CANCEL_URL'
});
```

---

## 8. MOBILE APP STRUCTURE

### Screens

```
App.js
├── Splash Screen
├── Onboarding (3 slides)
├── Auth
│   ├── Login
│   └── Register
├── Main Tabs
│   ├── Home (Browse content)
│   ├── Search
│   ├── Wallet (Coins + Crypto)
│   └── Profile
├── Series Detail
├── Video Player (Full screen)
├── Buy Coins
├── Subscribe
└── Settings
```

### RTL Support (Farsi/Arabic)

```javascript
import { I18nManager } from 'react-native';

// Check user language
if (language === 'fa' || language === 'ar') {
  I18nManager.forceRTL(true);
} else {
  I18nManager.forceRTL(false);
}
// App restart required
```

---

## 9. SECURITY REQUIREMENTS

### Must Have

- ✅ HTTPS only (TLS 1.3)
- ✅ Password hashing (bcrypt, cost: 12)
- ✅ JWT tokens (30-day expiry)
- ✅ Rate limiting (100 req/min per IP)
- ✅ Input validation (all endpoints)
- ✅ SQL injection prevention (parameterized queries)
- ✅ Private key encryption (AES-256)
- ✅ Smart contract audit before mainnet

### Anti-Cheat Measures

- ✅ Session validation (prevent multiple devices)
- ✅ Watch pattern analysis (detect bots)
- ✅ Random captcha (1% of requests)
- ✅ Device fingerprinting
- ✅ Maximum watch time validation

---

## 10. TESTING REQUIREMENTS

### Minimum Tests Required

**Backend:**

- ✅ Unit tests: 80% coverage
- ✅ API endpoint tests (all routes)
- ✅ Payment integration tests
- ✅ Blockchain tests (testnet)

**Mobile:**

- ✅ Test on 5+ iOS devices
- ✅ Test on 5+ Android devices
- ✅ RTL layout testing
- ✅ Video playback testing
- ✅ Payment flow testing

**Load Testing:**

- ✅ 1,000 concurrent users
- ✅ 10,000 requests/minute
- ✅ API response time <200ms

---

## 11. DEPLOYMENT

### Environments

1. **Development** - Local
2. **Staging** - Pre-production
3. **Production** - Live

### Deployment Checklist

- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] SSL certificates installed
- [ ] Backups automated (daily)
- [ ] Monitoring setup (Datadog/NewRelic)
- [ ] Error tracking (Sentry)
- [ ] CDN configured
- [ ] Rate limiting enabled
- [ ] Security headers configured

---

## 12. DELIVERABLES

### From Development Team

**Code:**

- Source code (GitHub/GitLab)
- Database schema + migrations
- Docker configuration
- Environment templates

**Documentation:**

- API documentation (Swagger)
- Setup guide (README)
- Deployment guide
- Architecture diagram

**Access:**

- Repository access
- Cloud platform access
- Database credentials
- Third-party service accounts

**Testing:**

- Test accounts (all roles)
- Test data sets
- Load test results

---

## 13. TIMELINE (12 Weeks)

```text
Week 1-2:   Project setup, database design, architecture
Week 3-4:   Backend APIs (auth, content, payments)
Week 5-6:   Blockchain integration, smart contracts
Week 7-8:   Mobile app (all screens)
Week 9-10:  Integration, features complete
Week 11:    Testing, bug fixes, optimization
Week 12:    Launch preparation, deployment
```

---

## 14. SUCCESS CRITERIA

### MVP Launch Ready When:

- ✅ 20+ series uploaded (300+ episodes)
- ✅ All core features working
- ✅ Tested on 10+ devices
- ✅ API response time <200ms
- ✅ Video playback success >98%
- ✅ Payment integration working (all gateways)
- ✅ Crypto claims working (testnet)
- ✅ App submitted to stores
- ✅ 80% test coverage
- ✅ Security audit completed

---

## 15. SUPPORT REQUIRED

### From Product Owner

- Content (series/episodes to upload)
- Marketing materials
- Payment gateway accounts
- Legal documents (terms, privacy)
- App Store accounts

### Questions for Developers

1. Which backend framework? (Node.js or Python)
2. Which video platform? (Theta or Wowza)
3. Team size and roles?
4. Preferred cloud provider? (AWS or GCP)
5. Timeline confirmation (12 weeks achievable?)

---

## 16. CONTACT

**Project Manager:** [Your Name]  
**Email:** [Your Email]  
**Available for:** Daily standups, questions, clarifications

---

## APPENDIX: QUICK REFERENCE

### Regional Coin Pricing

| Country | 100 Coins | 500 Coins | 1000 Coins |
|---------|-----------|-----------|------------|
| Iran | 50k IRR | 240k IRR | 450k IRR |
| Turkey | 40 TRY | 190 TRY | 360 TRY |
| Saudi | 10 SAR | 48 SAR | 90 SAR |
| Egypt | 79 EGP | 375 EGP | 700 EGP |

### Tech Stack Summary

- **Frontend:** React Native + TypeScript
- **Backend:** Node.js/Python + PostgreSQL + Redis
- **Video:** Theta Video API
- **Blockchain:** Polygon + USDT
- **Hosting:** AWS/GCP + Docker

### Payment Gateways Needed

- **Iran:** Zarinpal (primary)
- **Turkey:** iyzico
- **International:** Stripe
- **Crypto:** Direct USDT acceptance

---

**This PRD is ready for development team handoff. All technical specifications, database schemas, API endpoints, and business logic are clearly defined.**

**Questions? Contact product owner immediately.**
