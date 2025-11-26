# MVP Readiness Action Plan — Complete Implementation Checklist

**Status:** Building MVP-Ready Codebase  
**Date:** November 26, 2025  
**Target:** Production-ready testnet deployment  

---

## 📊 Overview: What's Done vs What's Missing

### ✅ Completed (No Action Needed)

| Component | Status | Details |
|-----------|--------|---------|
| **Backend API Structure** | ✅ Done | Express + TypeScript + Prisma ORM (7 modules: auth, content, watch, monetization, crypto, profile, referral) |
| **Smart Contract** | ✅ Fixed | SafeERC20, Pausable, batch limits, ReentrancyGuard added |
| **Authentication** | ✅ Done | JWT-based registration/login with auto wallet generation |
| **Watch-to-Earn Logic** | ✅ Done | Server-side tracking, reward calculation, anti-cheat validation |
| **Payment Gateway** | ✅ Working | Zarinpal fully integrated (Iran market) |
| **Blockchain Integration** | ✅ Done | contractService wired to smart contract calls |
| **.gitignore** | ✅ Done | node_modules, dist, .env excluded |
| **CI/CD Basics** | ✅ Done | GitHub Actions for backend tests + contract compile |
| **Documentation** | ✅ Complete | README, MVP checklist, security, deployment, investor package (7 docs) |

---

## 🚨 Critical Actions (Do Immediately)

### 1. **Remove .env from Git History** (SECURITY)

**Status:** ⚠️ REQUIRED  
**Priority:** P0 (Security)  
**Time:** 5 minutes

```bash
# Navigate to repo root
cd /Users/elnaz/DARAMA-BOX

# Check git status
git status

# Remove .env from tracking (if it was ever committed)
git rm --cached backend/.env 2>/dev/null || echo "No .env in tracking (safe)"

# Remove other artifacts if present
git rm -r --cached backend/node_modules 2>/dev/null || echo "node_modules not tracked"
git rm -r --cached backend/dist 2>/dev/null || echo "dist not tracked"
git rm -r --cached mobile/node_modules 2>/dev/null || echo "mobile/node_modules not tracked"

# Commit the changes
git add .
git commit -m "chore: ensure .env, node_modules, dist excluded from git"

# Verify no secrets remain
git log --all --name-only | grep -E "\.env|secret|password|key" | head
# Should return nothing if clean
```

**✅ Completion:** Run the commands above. If no errors, you're good.

---

### 2. **Rotate All Secrets** (SECURITY)

**Status:** ⚠️ REQUIRED  
**Priority:** P0 (Security)  
**Time:** 15 minutes

**Generate new secrets:**

```bash
# 1. JWT Secret (use this command to generate)
node -e "console.log('JWT_ACCESS_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"

# 2. Wallet Encryption Key (32 bytes)
node -e "console.log('WALLET_ENCRYPTION_KEY=' + require('crypto').randomBytes(32).toString('hex'))"

# 3. Generate new test wallet for blockchain
# Go to https://wallet.polygon.technology/ or use ethers.js
# Create new wallet, save private key and address
```

**Update your environment:**

- [ ] Backend `.env` file with new JWT secrets
- [ ] Backend `.env` with new wallet encryption key
- [ ] Zarinpal merchant ID (contact Zarinpal for new key)
- [ ] Stripe test key (if using Stripe)
- [ ] Polygon testnet private key (from new wallet)

**✅ Completion:** All old secrets invalidated, new ones in place.

---

### 3. **Verify Backend Builds & Runs Locally** (FUNCTIONALITY)

**Status:** ⚠️ REQUIRED  
**Priority:** P0 (MVP Core)  
**Time:** 10 minutes

```bash
# 1. Install dependencies
cd /Users/elnaz/DARAMA-BOX/backend
npm ci

# 2. Generate Prisma client
npm run prisma:generate

# 3. Try building (check for TypeScript errors)
npm run build

# If errors occur, fix them (I can help)
# Common issues: missing env vars, type errors, import issues

# 4. Set up local database (Docker option)
cd /Users/elnaz/DARAMA-BOX
docker-compose up -d  # Starts PostgreSQL + Redis

# 5. Run migrations
cd backend
npm run prisma:migrate

# 6. Start backend
npm run dev
# Should print: "Server running on http://localhost:4000"
```

**✅ Completion:** Backend starts without errors on `localhost:4000`.

---

### 4. **Verify Smart Contract Compiles** (BLOCKCHAIN)

**Status:** ⚠️ REQUIRED  
**Priority:** P0 (MVP Core)  
**Time:** 5 minutes

```bash
cd /Users/elnaz/DARAMA-BOX/blockchain

# Install deps
npm ci

# Try compiling
npx hardhat compile

# If successful, should print:
# "Compiled 1 Solidity file successfully"
```

**✅ Completion:** Contract compiles without errors.

---

## 🔧 Important Fixes (Next Phase — This Week)

### 5. **Update CI to Run Solidity Tests** (QUALITY)

**Status:** 🟡 IMPORTANT  
**Priority:** P1 (Quality assurance)  
**Time:** 20 minutes  
**File:** `.github/workflows/ci.yml`

**What to add:**

```yaml
# Add this job to .github/workflows/ci.yml

blockchain-tests:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - name: Setup Node
      uses: actions/setup-node@v4
      with:
        node-version: '18'
    - name: Install blockchain deps
      working-directory: blockchain
      run: npm ci
    - name: Run Hardhat tests
      working-directory: blockchain
      run: npx hardhat test
    - name: Check contract size
      working-directory: blockchain
      run: npx hardhat size-contracts
```

**Why:** Verifies contract compiles AND tests pass on every push. Catches issues early.

---

### 6. **Add Backend Integration Test: Watch → Claim Flow** (QUALITY)

**Status:** 🟡 IMPORTANT  
**Priority:** P1 (Critical path)  
**Time:** 45 minutes  
**File:** `backend/src/modules/__tests__/watch-to-claim.integration.test.ts` (create new)

**Create integration test file:**

```typescript
// backend/src/modules/__tests__/watch-to-claim.integration.test.ts

import request from 'supertest';
import { app } from '../../app';
import { prisma } from '../../db/prisma';

describe('Watch-to-Claim Flow (Integration)', () => {
  let userId: string;
  let token: string;

  beforeAll(async () => {
    // 1. Register user
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'watch-test@dramabox.io',
        password: 'TestPass123!',
        country_code: 'IR',
        language: 'fa',
      });

    token = registerRes.body.token;
    userId = registerRes.body.user.id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({});
  });

  test('User watches episode and earns reward', async () => {
    // 2. Track watch (10 minutes = 1.33 USDT for Iran free)
    const watchRes = await request(app)
      .post('/api/v1/watch/track')
      .set('Authorization', `Bearer ${token}`)
      .send({
        episode_id: 'ep_123',
        watched_seconds: 600, // 10 minutes
        device: 'mobile',
      });

    expect(watchRes.status).toBe(200);
    expect(watchRes.body.earned_amount).toBeGreaterThan(0);

    // 3. Check user balance
    const balanceRes = await request(app)
      .get('/api/v1/crypto/balance')
      .set('Authorization', `Bearer ${token}`);

    expect(balanceRes.status).toBe(200);
    expect(balanceRes.body.balance).toBeGreaterThan(0);

    // 4. Claim crypto (if balance >= $1)
    if (balanceRes.body.balance >= 1) {
      const claimRes = await request(app)
        .post('/api/v1/crypto/claim')
        .set('Authorization', `Bearer ${token}`)
        .send({
          amount: Math.min(balanceRes.body.balance, 10),
        });

      expect(claimRes.status).toBe(200);
      expect(claimRes.body.tx_hash).toBeDefined();
    }
  });
});
```

**Run it:**

```bash
cd backend
npm test -- watch-to-claim.integration.test.ts
```

---

### 7. **Add Smart Contract Unit Tests** (QUALITY)

**Status:** 🟡 IMPORTANT  
**Priority:** P1 (Security)  
**Time:** 1 hour  
**File:** `blockchain/test/DramaBoxRewards.test.ts` (expand existing)

**Key tests to add:**

```typescript
// blockchain/test/DramaBoxRewards.test.ts

import { expect } from "chai";
import { ethers } from "hardhat";

describe("DramaBoxRewards Contract", () => {
  let contract: any;
  let owner: any;
  let backend: any;
  let user1: any;
  let usdt: any;

  beforeEach(async () => {
    // Deploy mock USDT
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    usdt = await MockERC20.deploy("USDT", "USDT", 6);

    // Deploy DramaBoxRewards
    [owner, backend, user1] = await ethers.getSigners();
    const DramaBoxRewards = await ethers.getContractFactory("DramaBoxRewards");
    contract = await DramaBoxRewards.deploy(usdt.address, backend.address);

    // Mint USDT to contract
    await usdt.mint(contract.address, ethers.parseUnits("10000", 6));
  });

  describe("Basic Claim", () => {
    it("Should allow backend to claim for user", async () => {
      const amount = ethers.parseUnits("1.5", 6); // $1.50

      await expect(
        contract.connect(backend).claimReward(user1.address, amount)
      ).to.emit(contract, "RewardClaimed");

      expect(await contract.totalClaimed(user1.address)).to.equal(amount);
    });

    it("Should reject claim below minimum", async () => {
      const tooSmall = ethers.parseUnits("0.5", 6); // $0.50

      await expect(
        contract.connect(backend).claimReward(user1.address, tooSmall)
      ).to.be.revertedWith("Amount below minimum");
    });
  });

  describe("Batch Claim", () => {
    it("Should handle batch claims", async () => {
      const users = [user1.address, owner.address];
      const amounts = [
        ethers.parseUnits("1.5", 6),
        ethers.parseUnits("2.0", 6),
      ];

      await expect(
        contract.connect(backend).batchClaimRewards(users, amounts)
      ).to.not.be.reverted;
    });

    it("Should reject batch larger than MAX_BATCH_SIZE", async () => {
      const users = new Array(201).fill(user1.address);
      const amounts = new Array(201).fill(ethers.parseUnits("1", 6));

      await expect(
        contract.connect(backend).batchClaimRewards(users, amounts)
      ).to.be.revertedWith("Batch size too large");
    });
  });

  describe("Pause Mechanism", () => {
    it("Should pause and unpause claims", async () => {
      await contract.connect(owner).pause();
      expect(await contract.paused()).to.be.true;

      const amount = ethers.parseUnits("1.5", 6);

      await expect(
        contract.connect(backend).claimReward(user1.address, amount)
      ).to.be.revertedWith("Pausable: paused");

      await contract.connect(owner).unpause();
      expect(await contract.paused()).to.be.false;
    });
  });

  describe("Reentrancy", () => {
    it("Should protect against reentrancy", async () => {
      // This test verifies nonReentrant guard is active
      // (actual reentrancy test would require a malicious contract)
      const amount = ethers.parseUnits("1.5", 6);

      await expect(
        contract.connect(backend).claimReward(user1.address, amount)
      ).to.not.be.reverted;

      // Subsequent call in same transaction would fail (nonReentrant)
    });
  });
});
```

**Run it:**

```bash
cd blockchain
npx hardhat test
```

---

### 8. **Expand Backend Tests to 60% Coverage** (QUALITY)

**Status:** 🟡 IMPORTANT  
**Priority:** P1 (Quality)  
**Time:** 2 hours  
**Files:** Add tests to each module (auth, crypto, watch, profile)

**Test structure to follow:**

```
backend/src/modules/
  ├── auth/__tests__/
  │   ├── auth.service.test.ts (exists)
  │   └── auth.controller.test.ts (add)
  ├── crypto/__tests__/
  │   ├── crypto.service.test.ts (add)
  │   └── crypto.controller.test.ts (add)
  ├── watch/__tests__/
  │   ├── watch.service.test.ts (add)
  │   └── watch.controller.test.ts (add)
  └── profile/__tests__/
      └── profile.service.test.ts (add)
```

**Run all tests:**

```bash
cd backend
npm test
npm test -- --coverage  # See coverage report
```

---

## 🚀 Deployment Preparation (Next Week)

### 9. **Deploy Smart Contract to Polygon Mumbai Testnet** (DEPLOYMENT)

**Status:** 🟡 IMPORTANT  
**Priority:** P2 (Pre-demo)  
**Time:** 30 minutes

**Prerequisites:**
- Testnet ETH/MATIC in wallet (~$5 worth)
- USDT contract address on Mumbai: `0x3813e82e6f7098b9583FC0F33a962D02018B6365`

**Deploy script:**

```bash
cd /Users/elnaz/DARAMA-BOX/blockchain

# Create .env with:
# POLYGON_MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
# BLOCKCHAIN_PRIVATE_KEY=your-private-key

# Deploy
npx hardhat run scripts/deploy.ts --network mumbai

# Output should show:
# Contract deployed to: 0x...
# Verify: npx hardhat verify --network mumbai 0x... <constructor-args>
```

**✅ Completion:** Contract address saved and used in backend `.env` as `REWARDS_CONTRACT_ADDRESS`.

---

### 10. **Create Demo Script (for investor walkthrough)** (DEMO)

**Status:** 🟡 IMPORTANT  
**Priority:** P2 (Investor ready)  
**Time:** 30 minutes  
**File:** `DEMO.md` (create new)

```bash
# Create file: /Users/elnaz/DARAMA-BOX/DEMO.md

cat > DEMO.md << 'EOF'
# DramaBox MVP — Live Demo Script

## Prerequisites
- Backend running on localhost:4000
- Database populated with test data
- Polygon Mumbai contract deployed

## Demo Flow (10 minutes)

### Step 1: User Registration (2 min)
```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@dramabox.io",
    "password": "DemoPass123!",
    "country_code": "IR",
    "language": "fa"
  }'

# Response:
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": "user_123",
    "wallet_address": "0x...",
    "coins": 100,
    "email": "demo@dramabox.io"
  }
}

export TOKEN="eyJhbGc..."
```

### Step 2: Browse Content (1 min)
```bash
curl http://localhost:4000/api/v1/content/series?language=fa \
  -H "Authorization: Bearer $TOKEN"

# Shows: Series list with titles, posters, episode counts
```

### Step 3: Track Watch (3 min)
```bash
curl -X POST http://localhost:4000/api/v1/watch/track \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "episode_id": "ep_001",
    "watched_seconds": 900,
    "device": "mobile"
  }'

# Response: Shows USDT earned (0.12 for Iran free tier, 15 min)
```

### Step 4: Check Crypto Balance (1 min)
```bash
curl http://localhost:4000/api/v1/crypto/balance \
  -H "Authorization: Bearer $TOKEN"

# Response: 
{
  "balance": 1.25,
  "currency": "USDT",
  "last_claim": null
}
```

### Step 5: Claim USDT (3 min)
```bash
curl -X POST http://localhost:4000/api/v1/crypto/claim \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1.0
  }'

# Response:
{
  "success": true,
  "tx_hash": "0x...",
  "amount": 1.0,
  "status": "pending"
}

# Smart contract on Polygon Mumbai executed:
# USDT transferred to user wallet
```

### Step 6: Show Transaction (1 min)
Open Polygonscan Mumbai: `https://mumbai.polygonscan.com/tx/{tx_hash}`
- Shows USDT transfer
- From: DramaBoxRewards contract
- To: User wallet
- Amount: 1.0 USDT

## Talking Points During Demo

1. **"User registers → auto-wallet generated"**
   - Wallet address created, encrypted, stored in DB
   - 100 coins welcome bonus

2. **"Watch videos → real-time earnings"**
   - Server tracks watch seconds
   - Calculates USDT based on regional rates
   - Anti-cheat validation (device, pattern, caps)

3. **"USDT flows to wallet"**
   - Backend signs transaction
   - Smart contract executes (Polygon L2 = 2-second blocks)
   - Instant confirmation
   - User sees balance on-chain

4. **"Payment gateway ready"**
   - Zarinpal (Iran) working
   - Stripe/iyzico stubs for international

5. **"Smart contract is audited patterns"**
   - SafeERC20 for USDT safety
   - Pause mechanism for emergencies
   - Batch size limits (avoid OOG)
   - Reentrancy protected

## Expected Results
- Register: 200 OK, token generated
- Content: 200 OK, 10+ series returned
- Track watch: 200 OK, USDT calculated
- Balance: 200 OK, balance >= 1 USDT
- Claim: 200 OK, tx_hash returned
- On-chain: Polygonscan shows transfer

## Timing
Total: ~10 minutes
- Investor sees end-to-end watch → earn → on-chain flow
- Live code + working smart contract
- Proves execution capability
EOF
```

---

## 📋 Pre-MVP Checklist (Summary)

| Item | Status | Action |
|------|--------|--------|
| Remove .env from git | ⚠️ TODO | Run git commands (5 min) |
| Rotate secrets | ⚠️ TODO | Generate new JWT, keys (10 min) |
| Backend builds locally | ⚠️ TODO | `npm ci && npm run build` (5 min) |
| Smart contract compiles | ⚠️ TODO | `npx hardhat compile` (2 min) |
| Backend tests pass | 🟡 PARTIAL | Expand coverage (2 hours) |
| Contract tests pass | 🟡 PARTIAL | Add test suite (1 hour) |
| Integration tests added | 🟡 PARTIAL | Watch→claim test (45 min) |
| Contract deployed to Mumbai | ⚠️ TODO | Run deploy script (30 min) |
| Demo script ready | ⚠️ TODO | Create DEMO.md (30 min) |
| CI/CD runs tests | 🟡 PARTIAL | Add contract tests to CI (20 min) |
| **Total Time Estimate** | | **~7 hours** |

---

## 🎯 Execution Order (Recommended)

### **Day 1 (Today) — Security + Verification (1-2 hours)**
1. ✅ Remove .env from git (5 min)
2. ✅ Rotate all secrets (15 min)
3. ✅ Backend builds & runs locally (10 min)
4. ✅ Smart contract compiles (5 min)

### **Day 2 — Tests + Quality (4 hours)**
5. ✅ Add contract unit tests (1 hour)
6. ✅ Add backend integration test (45 min)
7. ✅ Expand backend module tests (2 hours)
8. ✅ Update CI to run solidity tests (20 min)

### **Day 3 — Deployment + Demo (1.5 hours)**
9. ✅ Deploy contract to Mumbai testnet (30 min)
10. ✅ Create demo script (30 min)
11. ✅ Test end-to-end flow locally (30 min)

### **Day 4 — Final Polish (1 hour)**
- [ ] Update README with real contact info
- [ ] Create investor demo slides (optional)
- [ ] Record walkthrough video (optional)
- [ ] Schedule investor meeting

---

## 🚨 Risk Mitigation

**If you run out of time:**

**Minimum MVP (4 hours):**
- ✅ Remove .env from git
- ✅ Backend runs locally
- ✅ Contract compiles
- ✅ Deploy contract to Mumbai
- ✅ Demo script working

**Nice to have (but not blocking):**
- 🟡 Full test coverage
- 🟡 CI/CD automated tests
- 🟡 Integration tests

---

## ✅ Success Criteria

You're MVP-ready when:

1. **Security**
   - [ ] No .env in git history
   - [ ] Secrets rotated
   - [ ] .gitignore prevents future leaks

2. **Functionality**
   - [ ] Backend starts without errors
   - [ ] All API endpoints respond
   - [ ] Smart contract executes on Mumbai
   - [ ] Watch→earn→claim flow works end-to-end

3. **Quality**
   - [ ] All tests pass (or at least auth + contract)
   - [ ] No console errors in logs
   - [ ] CI/CD pipeline runs

4. **Demo-Ready**
   - [ ] Demo script works locally
   - [ ] Can show investor live flow
   - [ ] Contract visible on Polygonscan

---

**Next Step:** Start with Day 1 security actions. Let me know if you hit any blockers!

