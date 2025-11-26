# MVP Checklist — DramaBox Watch-to-Earn Platform

**Status:** In Progress  
**Target Launch:** 12 weeks  
**Last Updated:** November 26, 2025

---

## Executive Summary

This checklist ensures all MVP features are built, tested, and ready for investor demo and testnet launch. Each section maps to the PRD and technical specification.

---

## 🔒 Security & Repository Hygiene

### Critical (Do First)

- [ ] **Remove `.env` from git history**
  - Run: `git rm --cached backend/.env && git commit -m "chore: remove .env from tracking"`
  - Rotate all secrets (DB password, JWT secret, BLOCKCHAIN_PRIVATE_KEY, ZARINPAL key)
  - Ensure `.gitignore` includes `.env`, `node_modules/`, `dist/`
  - Verify no new commits contain secrets using git-secrets or similar

- [ ] **Remove build artifacts from tracking**
  - Run: `git rm -r --cached backend/node_modules backend/dist mobile/node_modules || true`
  - Commit `.gitignore` updates
  - Verify no `package-lock.json` in tracked files (keep it for reproducibility)

- [ ] **Verify `.gitignore` is complete**
  - Includes: `.env*`, `node_modules/`, `dist/`, `*.log`, `coverage/`, `.DS_Store`, IDE config
  - Status: ✅ Already added top-level `.gitignore`

- [ ] **Smart contract audit plan**
  - [ ] Run `slither` static analysis on `blockchain/contracts/DramaBoxRewards.sol`
  - [ ] Schedule manual security review before mainnet deployment
  - [ ] Add audit report to `/docs/security/` before production

---

## ✅ Backend API

### Authentication & Users

- [ ] **User registration** (`POST /api/v1/auth/register`)
  - [x] Email/phone validation
  - [x] Password hashing (bcrypt, cost: 12)
  - [x] Auto-generate crypto wallet
  - [ ] Return wallet backup phrase to client (encrypted storage guide)
  - [ ] Add end-to-end test

- [ ] **Login** (`POST /api/v1/auth/login`)
  - [x] Email + password authentication
  - [x] JWT token generation (30-day expiry, configurable)
  - [ ] Verify token refresh mechanism works
  - [ ] Add test for token expiry and refresh

- [ ] **Password reset** (optional for MVP, document as future)
  - [ ] Email-based reset flow with time-limited tokens

- [ ] **Profile endpoints** (`GET /api/v1/profile/:userId`)
  - [x] Get user profile (email, wallet, stats)
  - [x] Update profile (email, language, country)
  - [x] Get watch history aggregation
  - [ ] Test all endpoints with auth middleware

### Content Management

- [ ] **Series & Episodes**
  - [x] List series with pagination (`GET /api/v1/series`)
  - [x] Get series details & episodes (`GET /api/v1/series/:id`)
  - [x] Search/filter by genre, language
  - [ ] Add full-text search support (or document as Phase 2)
  - [ ] Verify multi-language translation query logic
  - [ ] Add test for episode filtering and sorting

- [ ] **Content upload** (admin endpoint, document process)
  - [ ] Endpoint to upload series metadata + video URL
  - [ ] Validate video format and duration
  - [ ] Add Theta Video API integration test (or mock)

### Watch & Earn

- [ ] **Track watch time** (`POST /api/v1/episodes/:id/watch`)
  - [x] Accept watch_seconds, current_position, completed flag
  - [x] Calculate crypto reward based on region/tier/daily cap
  - [x] Anti-cheat: validate watch_seconds <= episode duration + 10%
  - [x] Record watch_history transaction
  - [ ] Add integration test: watch 5 min → earn crypto
  - [ ] Verify daily cap enforcement (free/basic/premium)
  - [ ] Test cap reset at UTC midnight

- [ ] **Get episode play URL** (`GET /api/v1/episodes/:id/play`)
  - [x] Unlock check (free/ad/coins/subscription)
  - [x] Return video URL with quality/subtitle options
  - [ ] Test return format matches client expectations
  - [ ] Verify Theta API integration (or mock)

- [ ] **Unlock episode** (`POST /api/v1/episodes/:id/unlock`)
  - [x] Check coin balance
  - [x] Deduct coins and create unlocked_episodes record
  - [ ] Test insufficient coins error (400)
  - [ ] Test subscription override (premium users unlock all)
  - [ ] Test already-unlocked episode (idempotent)

### Monetization

- [ ] **Coin packages** (`GET /api/v1/coins/packages`)
  - [x] Return regional pricing (IR: IRR, TR: TRY, SA: SAR, EG: EGP)
  - [x] Query by country_code parameter
  - [ ] Test all 4 regions return correct prices
  - [ ] Add cache headers (expires: 1 hour)

- [ ] **Purchase coins** (`POST /api/v1/coins/purchase`)
  - [x] Create payment intent with gateway (Zarinpal)
  - [x] Return payment URL to client
  - [ ] Verify Zarinpal integration: request → payment URL
  - [ ] Add webhook handler for payment verification
  - [ ] Test success: coins credited to user

- [ ] **Subscription plans** (`GET /api/v1/subscription/plans`)
  - [x] List basic/premium plans with regional pricing
  - [x] Query by country_code
  - [ ] Test all regions return correct prices

- [ ] **Subscribe** (`POST /api/v1/subscription/subscribe`)
  - [x] Create subscription with payment gateway
  - [x] Set subscription_expires timestamp (30 days from now)
  - [ ] Add webhook handler for verification
  - [ ] Test subscription unlock override (all episodes free)

### Payment Gateways

- [ ] **Zarinpal (Iran)** ✅ Implemented
  - [x] Payment request endpoint configured
  - [x] Verification callback implemented
  - [ ] Test end-to-end in staging environment
  - [ ] Document callback URL in production deploy guide

- [ ] **iyzico (Turkey)** 🚧 TODO
  - [ ] Implement payment request endpoint
  - [ ] Add verification callback
  - [ ] Test with iyzico sandbox
  - [ ] Add to CI/CD (mock for tests)

- [ ] **Stripe (International)** 🚧 TODO
  - [ ] Implement Stripe checkout session creation
  - [ ] Add webhook listener for payment confirmation
  - [ ] Test with Stripe test keys
  - [ ] Add to CI/CD (mock for tests)

### Crypto Rewards & Claims

- [ ] **Get balance** (`GET /api/v1/crypto/balance/:userId`)
  - [x] Return balance, pending claims, total earned
  - [ ] Test endpoint returns correct balance

- [ ] **Claim rewards** (`POST /api/v1/crypto/claim`)
  - [x] Minimum $1 USDT check
  - [x] Deduct from user.cryptoBalance
  - [x] Call `contractService.claimReward()` to trigger blockchain tx
  - [x] Record transaction in DB with tx_hash
  - [ ] Test claim success flow
  - [ ] Test insufficient balance error (400)
  - [ ] Test below minimum amount error (400)
  - [ ] Verify mock tx_hash generation in dev mode (no blockchain required)

- [ ] **Get history** (`GET /api/v1/crypto/history/:userId`)
  - [x] Return list of claim/earn transactions
  - [ ] Test filtering by transaction type
  - [ ] Verify pagination works (take: 100)

- [ ] **Blockchain integration** (`backend/src/services/blockchain/contractService.ts`)
  - [x] contractService initialized with RPC + wallet + contract address
  - [x] `claimReward()` method calls contract with ethers.js
  - [x] Mock fallback for dev environment (no BLOCKCHAIN_PRIVATE_KEY)
  - [ ] Test against Hardhat node (local testnet)
  - [ ] Test against Polygon Mumbai (public testnet)
  - [ ] Verify gas estimation and tx confirmation waiting

### Referral System (MVP nice-to-have)

- [ ] **Generate referral code** (on registration or profile update)
  - [x] Create unique code for each user
  - [ ] Test code uniqueness

- [ ] **Accept referral on signup**
  - [x] Check referral_code in register payload
  - [x] Record referral relationship
  - [ ] Test both users get bonus coins (if configured)

- [ ] **Referral stats**
  - [x] Track total_referrals count
  - [ ] Test endpoint returns correct count

### API Quality

- [ ] **Input validation** (Zod schemas)
  - [x] All endpoints have DTOs with Zod validation
  - [ ] Test invalid inputs return 400 with error message
  - [ ] Test email/phone validation

- [ ] **Error handling**
  - [x] `ApiError` middleware catches errors
  - [x] Consistent error response format
  - [ ] Test 404 (not found), 400 (bad request), 500 (server error) responses

- [ ] **Rate limiting**
  - [x] Global rate limit: 100 req/min per IP
  - [x] Auth endpoints stricter: 5 login attempts per 15 min
  - [ ] Test rate limit headers returned (X-RateLimit-*)
  - [ ] Test breaching limit returns 429

- [ ] **Logging**
  - [x] Pino logger configured
  - [ ] Verify logs written to stdout (container-friendly)
  - [ ] Check request/response logging includes auth user ID

---

## 🔗 Blockchain

### Smart Contract (`blockchain/contracts/DramaBoxRewards.sol`)

- [x] **Contract structure**
  - [x] SafeERC20 import (USDT safety)
  - [x] Ownable (access control)
  - [x] ReentrancyGuard (safety)
  - [x] Pausable (emergency pause)

- [x] **Functions**
  - [x] `claimReward(user, amount)` — onlyBackend, nonReentrant, whenNotPaused
  - [x] `batchClaimRewards(users[], amounts[])` — with MAX_BATCH_SIZE guard
  - [x] `updateBackendAddress(newAddress)` — onlyOwner
  - [x] `emergencyWithdraw(amount, to)` — onlyOwner, nonReentrant, emits event
  - [x] `pause/unpause()` — onlyOwner

- [x] **Safety fixes applied**
  - [x] Removed invalid `Ownable(msg.sender)` constructor call
  - [x] Replaced `transfer` with `safeTransfer` (SafeERC20)
  - [x] Added `whenNotPaused` to claim functions
  - [x] Added `MAX_BATCH_SIZE = 200` guard to batch claims
  - [x] Added `EmergencyWithdrawn` event
  - [x] Added `nonReentrant` to `emergencyWithdraw`

- [ ] **Unit tests** (`blockchain/test/DramaBoxRewards.test.ts`)
  - [ ] Test `claimReward` with valid amount → deducts + emits event
  - [ ] Test `claimReward` with insufficient balance → reverts
  - [ ] Test `claimReward` with below MIN_CLAIM_AMOUNT → reverts
  - [ ] Test `batchClaimRewards` with valid array
  - [ ] Test batch with oversized array (>MAX_BATCH_SIZE) → reverts
  - [ ] Test `pause()` blocks claims
  - [ ] Test `emergencyWithdraw` by owner
  - [ ] Test non-owner cannot call owner functions
  - [ ] Test reentrancy protection (mock callback)
  - [ ] Test with mock ERC20 (simulate USDT non-bool transfer)

- [ ] **Deployment scripts** (`blockchain/scripts/deploy.ts`)
  - [x] Script exists, configurable for Mumbai/Mainnet
  - [ ] Test script on Hardhat node (local)
  - [ ] Test script on Polygon Mumbai testnet
  - [ ] Record deployed contract address for backend env

- [ ] **Verification** (`blockchain/scripts/verify.ts`)
  - [x] Script exists for Etherscan verification
  - [ ] Test verification on Mumbai testnet
  - [ ] Verify source code is publicly readable

### Hardhat Setup

- [x] **Config** (`blockchain/hardhat.config.js`)
  - [x] Compile Solidity 0.8.20
  - [x] Network configs for Mumbai/Mainnet/localhost
  - [ ] Ensure `.env.example` has all required vars

- [ ] **Local testing**
  - [ ] Run `npx hardhat test` → all tests pass
  - [ ] Run `npx hardhat node` → local fork available for integration tests

- [ ] **CI integration**
  - [x] CI workflow added (`.github/workflows/ci.yml`)
  - [x] Runs `npm ci && npx hardhat compile`
  - [ ] Expand CI to run `npx hardhat test` (add to workflow)
  - [ ] Add solidity linter/slither to CI

---

## 📱 Mobile App (React Native)

### Project Setup

- [ ] **Initialization**
  - [x] React Native 0.72+ with TypeScript
  - [x] Navigation (React Navigation)
  - [x] State management (Redux)
  - [ ] Test app builds for iOS and Android

- [ ] **Configuration**
  - [ ] API URL correctly pointed to staging backend (not hardcoded to prod)
  - [ ] Environment file for staging vs. prod (.env.development, .env.production)
  - [ ] FCM/Push notification setup (for Phase 2)

### Screens & Navigation

- [ ] **Onboarding**
  - [ ] Splash screen (2-3 sec)
  - [ ] 3-slide intro (features, earn, community)
  - [ ] Skip button available

- [ ] **Authentication**
  - [ ] Login screen (email + password)
  - [ ] Register screen (email, password, country, language)
  - [ ] Password validation feedback
  - [ ] Error message handling (invalid credentials, server error)

- [ ] **Home (Content Discovery)**
  - [ ] Featured series carousel
  - [ ] List of series by genre/language
  - [ ] Pull-to-refresh
  - [ ] Pagination/infinite scroll
  - [ ] Search bar (open search screen)

- [ ] **Search**
  - [ ] Text input with autocomplete
  - [ ] Filter by genre, language
  - [ ] Results displayed in grid/list
  - [ ] Empty state message

- [ ] **Series Detail**
  - [ ] Series cover image, title, description
  - [ ] Episodes list with lock/unlock status
  - [ ] Tap episode → Video Player screen
  - [ ] Add to favorites button

- [ ] **Video Player**
  - [ ] Full-screen vertical video (9:16)
  - [ ] Play/pause controls
  - [ ] Seek bar with time display
  - [ ] Quality selector (auto, 360p, 720p, 1080p)
  - [ ] Subtitle toggle
  - [ ] Next episode button (appear on completion)
  - [ ] Real-time earnings counter (top-right corner, updates every 30s)
  - [ ] RTL-safe layout (Farsi/Arabic)
  - [ ] Test on 5+ iOS devices (real hardware if possible)
  - [ ] Test on 5+ Android devices (real hardware if possible)

- [ ] **Wallet (Coins & Crypto)**
  - [ ] Display coin balance (large, center)
  - [ ] Display USDT balance (large, center)
  - [ ] Claim USDT button (if balance >= $1)
  - [ ] Transaction history (scrollable, recent first)
  - [ ] Buy coins button → Payment flow

- [ ] **Buy Coins**
  - [ ] List coin packages (regional prices)
  - [ ] Select package → initiate payment
  - [ ] Payment gateway redirect (Zarinpal/Stripe)
  - [ ] Return to app on success/cancel
  - [ ] Show confirmation message + coins credited

- [ ] **Profile**
  - [ ] User email, country, language
  - [ ] Watch stats (total hours, episodes, earnings)
  - [ ] Logout button
  - [ ] Settings link

### Video & Streaming

- [ ] **Video player library**
  - [x] `react-native-video` integrated
  - [ ] Test playback on 5+ iOS devices
  - [ ] Test playback on 5+ Android devices
  - [ ] Test adaptive bitrate (if using HLS)

- [ ] **Watch tracking**
  - [ ] Send watch events to backend every 30s
  - [ ] Include: episode_id, watch_seconds, current_position
  - [ ] Handle offline (queue events, sync on reconnect)
  - [ ] Display earnings counter (updated on each ping)

- [ ] **Unlock flow**
  - [ ] Tap locked episode → dialog (cost, pay with coins, subscribe, watch ad)
  - [ ] Select payment method → initiate unlock
  - [ ] Confirm success → reload episode list

### Multi-language & RTL

- [ ] **i18n setup**
  - [x] i18next configured with fa/tr/ar/en
  - [ ] Test language switching (app restart required)
  - [ ] Verify all strings translated to 4 languages

- [ ] **RTL layout**
  - [x] Farsi & Arabic force RTL via `I18nManager.forceRTL()`
  - [ ] Test layout on actual Farsi/Arabic devices
  - [ ] Verify video player controls are RTL-safe
  - [ ] Test text input RTL behavior

### Security & Privacy

- [ ] **Data storage**
  - [ ] JWT token stored in secure device storage (not AsyncStorage)
  - [ ] Recommend SecureStore or similar (react-native-keychain)
  - [ ] Add to docs: how to store encrypted wallet backup phrase

- [ ] **API security**
  - [ ] HTTPS enforced (no http:// fallback)
  - [ ] Bearer token in Authorization header
  - [ ] Validate SSL certificates

### Testing

- [ ] **Unit tests**
  - [ ] Test video player state (play/pause/seek)
  - [ ] Test watch event batching logic
  - [ ] Test reward calculation on client (if any)

- [ ] **E2E tests**
  - [ ] Register → login → watch episode → earn crypto
  - [ ] Buy coins → unlock episode → watch
  - [ ] Claim USDT (mock blockchain)

- [ ] **Device testing**
  - [ ] Test on 5+ iOS devices (physical or simulator)
  - [ ] Test on 5+ Android devices (physical or emulator)
  - [ ] Test RTL (Arabic/Farsi) on real devices

---

## 🐳 Docker & Infrastructure

### Docker Compose

- [x] **docker-compose.yml**
  - [x] PostgreSQL 14+ service
  - [x] Redis 7+ service
  - [ ] Verify services start: `docker-compose up -d`
  - [ ] Verify backend connects to DB
  - [ ] Verify Redis is accessible

- [ ] **Dockerfile.backend**
  - [x] Multi-stage build for Node.js
  - [ ] Test build: `docker build -f docker/Dockerfile.backend -t dramabox-backend .`
  - [ ] Test image runs: `docker run -e DATABASE_URL=... dramabox-backend`

### Environment Configuration

- [ ] **.env.example files**
  - [x] `backend/env.example` — all vars documented
  - [ ] `blockchain/.env.example` — POLYGON_RPC, private key
  - [ ] Copy templates in setup guide

- [ ] **Secrets management**
  - [ ] DO NOT commit `.env` files
  - [ ] Use GitHub Actions secrets for CI (if deploying from GitHub)
  - [ ] Use cloud provider secrets (AWS Secrets Manager, GCP Secret Manager)

---

## 🧪 Testing & Quality

### Backend Tests

- [ ] **Unit tests** (existing: `backend/src/modules/auth/__tests__`)
  - [x] Auth service tests
  - [ ] Expand to: watch, crypto, profile, monetization services
  - [ ] Target: 80% coverage

- [ ] **API integration tests**
  - [ ] Test full request/response cycle
  - [ ] Use supertest library
  - [ ] Mock database for isolated tests
  - [ ] Test error responses

- [ ] **Payment integration tests**
  - [ ] Mock Zarinpal API
  - [ ] Test payment request → verification flow
  - [ ] Test error handling (failed payment, timeout)

- [ ] **Blockchain integration tests**
  - [ ] Run Hardhat node locally
  - [ ] Deploy test contract
  - [ ] Call `contractService.claimReward()` against local contract
  - [ ] Verify claim transaction succeeds/fails as expected

- [ ] **Database tests**
  - [ ] Prisma schema validation
  - [ ] Migration scripts tested
  - [ ] Seed data loads without error

### Blockchain Tests

- [ ] **Smart contract unit tests**
  - [ ] Run `npx hardhat test` — all pass
  - [ ] Coverage report (hardhat-coverage plugin)
  - [ ] Target: >90% coverage for critical functions

### CI/CD Pipeline

- [x] **GitHub Actions workflow** (`.github/workflows/ci.yml`)
  - [x] Trigger on push to main
  - [x] Install dependencies
  - [x] Run backend tests
  - [x] Compile smart contracts
  - [ ] Add: run hardhat tests
  - [ ] Add: run linter (eslint, prettier)
  - [ ] Add: npm audit (security scan)
  - [ ] Add: solidity static analysis (slither)

---

## 📊 Analytics & Monitoring

- [ ] **Error tracking** (Sentry or similar)
  - [ ] Configure Sentry in backend
  - [ ] Configure Sentry in mobile app
  - [ ] Test error reporting

- [ ] **Application monitoring** (optional for MVP, plan for Phase 1.1)
  - [ ] Datadog or New Relic integration
  - [ ] Monitor API response times, error rates
  - [ ] Set up alerts for critical errors

- [ ] **Logging**
  - [x] Pino logger configured
  - [ ] Logs include request ID, user ID, timestamp
  - [ ] Logs output to stdout (container-friendly)

---

## 📚 Documentation

- [ ] **API documentation**
  - [ ] Swagger/OpenAPI spec (auto-generate from code)
  - [ ] Or: Postman collection for manual testing
  - [ ] Include all endpoints, request/response examples

- [ ] **Setup guide** (README.md)
  - [x] Prerequisites, dependencies
  - [x] Quick start (local dev)
  - [ ] Test all commands work as written

- [ ] **Deployment guide** (DEPLOYMENT.md)
  - [ ] Environment variables for staging/production
  - [ ] Database migration steps
  - [ ] Blockchain contract deployment (testnet + mainnet)
  - [ ] Step-by-step for AWS/GCP deployment

- [ ] **Security guide** (SECURITY.md)
  - [ ] How to report vulnerabilities
  - [ ] Security best practices (env vars, API keys, wallet keys)
  - [ ] Audit checklist before mainnet

- [ ] **Mobile app setup** (mobile/README.md)
  - [ ] iOS setup (Xcode, CocoaPods)
  - [ ] Android setup (Android Studio, Gradle)
  - [ ] Emulator/device testing instructions

- [ ] **Architecture diagram** (docs/)
  - [ ] System components and data flow
  - [ ] Show mobile → API → blockchain interactions

---

## 🚀 Launch Readiness

### Pre-Launch Checks

- [ ] **Secrets audited & rotated**
  - [ ] No private keys in repo history
  - [ ] All env vars configured for staging
  - [ ] Backup of contract deployment keys secured

- [ ] **Contracts tested**
  - [ ] All unit tests pass
  - [ ] Contract deployed to Mumbai testnet
  - [ ] Contract address verified on block explorer

- [ ] **Backend tested & running**
  - [ ] All tests pass (80%+ coverage)
  - [ ] Deployed to staging environment
  - [ ] Health check endpoint responds

- [ ] **Mobile app tested**
  - [ ] Builds on iOS and Android
  - [ ] Tested on 5+ devices each
  - [ ] No critical console errors
  - [ ] All navigation flows work

- [ ] **Investor demo rehearsal**
  - [ ] Demo script written and timed (15 min max)
  - [ ] Test all demo flows on staging
  - [ ] Backup plan if blockchain is slow

- [ ] **Documentation complete**
  - [ ] README, setup guide, deployment guide
  - [ ] API docs or Postman collection
  - [ ] Security & contribution guidelines

---

## 📋 Post-MVP (Phase 1.1, Week 13+)

- [ ] Admin dashboard (content management UI)
- [ ] Push notifications (Firebase Cloud Messaging)
- [ ] Offline downloads (premium feature)
- [ ] Advanced analytics dashboard
- [ ] Referral rewards system (fully automated)
- [ ] Custom token (DRAMA) launch
- [ ] Mainnet deployment (contract audit required)
- [ ] App Store & Google Play submission

---

## Sign-off

- **Backend Lead:** ___________  Date: _____
- **Blockchain Lead:** ___________  Date: _____
- **Mobile Lead:** ___________  Date: _____
- **Product Lead:** ___________  Date: _____

---

**Last reviewed:** November 26, 2025  
**Next review:** December 3, 2025 (weekly)
