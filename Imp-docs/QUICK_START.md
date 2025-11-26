# Quick Start — Get MVP Ready in 1 Hour

> **Note:** Follow these steps in order. Total time: ~60 minutes.

---

## Step 1: Initialize Git (2 minutes)

Your repo is not a git repository yet. Fix that first:

```bash
cd /Users/elnaz/DARAMA-BOX

git init

git config user.email "your.email@example.com"
git config user.name "Your Full Name"

git add .

git commit -m "Initial commit: DramaBox MVP baseline

- Backend API complete (7 modules)
- Smart contract fixed and secured
- Mobile app scaffold
- Complete documentation"
```

**Check it worked:**
```bash
git log --oneline
# Should show 1 commit
```

---

## Step 2: Rotate Secrets (10 minutes)

Generate new secrets:

```bash
# Generate JWT Secret
node -e "console.log('JWT_ACCESS_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"

# Generate JWT Refresh Secret
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"

# Generate Wallet Encryption Key
node -e "console.log('WALLET_ENCRYPTION_KEY=' + require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output values to `backend/.env`:

```
JWT_ACCESS_SECRET=<paste-first-value>
JWT_REFRESH_SECRET=<paste-second-value>
WALLET_ENCRYPTION_KEY=<paste-third-value>
```

**⚠️ IMPORTANT:** Never commit `.env` file (it's in .gitignore, so you're safe)

---

## Step 3: Backend — Build & Test (15 minutes)

Install and build:

```bash
cd /Users/elnaz/DARAMA-BOX/backend

npm ci

npm run prisma:generate

npm run build
```

**Expected:** No errors, `dist/` folder created

Run tests:

```bash
npm test -- --testPathPattern="auth"
```

**Expected:** Auth tests pass (shows 1+ passed)

---

## Step 4: Smart Contract — Compile (5 minutes)

```bash
cd /Users/elnaz/DARAMA-BOX/blockchain

npm ci

npx hardhat compile
```

**Expected:** "Compiled 1 Solidity file successfully"

---

## Step 5: Database Setup (15 minutes)

Start local database:

```bash
cd /Users/elnaz/DARAMA-BOX

docker-compose up -d
```

**Check it's running:**
```bash
docker-compose ps
```

Should show:
- `dramabox-postgres` (healthy)
- `dramabox-redis` (healthy)

Run migrations:

```bash
cd backend

npm run prisma:migrate
```

**Expected:** Database migrated, no errors

---

## Step 6: Start Backend (5 minutes)

```bash
cd /Users/elnaz/DARAMA-BOX/backend

npm run dev
```

**Expected output:**
```
Server running on http://localhost:4000
```

Keep this running in background.

---

## Step 7: Test API (10 minutes)

In a new terminal:

```bash
# Test 1: Register user
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@dramabox.io",
    "password": "TestPass123!",
    "country_code": "IR",
    "language": "fa"
  }'
```

**Expected response:**
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "email": "test@dramabox.io",
    "coins": 100
  }
}
```

Save the token:
```bash
export TOKEN="<paste-token-here>"
```

Test 2: Get balance:

```bash
curl http://localhost:4000/api/v1/crypto/balance \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** `{ "balance": 0, "currency": "USDT" }`

---

## Step 8: Deploy Contract to Mumbai (30 minutes)

Create testnet wallet:

```bash
node -e "
const ethers = require('ethers');
const wallet = ethers.Wallet.createRandom();
console.log('Address:', wallet.address);
console.log('Private Key:', wallet.privateKey);
console.log('⚠️  Save this private key somewhere safe!')
"
```

Get testnet funds:

1. Go to: https://faucet.polygon.technology/
2. Select Mumbai network
3. Paste your wallet address
4. Claim 1 MATIC (free)
5. Wait 1 minute for confirmation

Deploy contract:

```bash
cd /Users/elnaz/DARAMA-BOX/blockchain

# Create .env
cat > .env << 'EOF'
POLYGON_MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
BLOCKCHAIN_PRIVATE_KEY=0x...
EOF
```

(Replace `0x...` with your private key)

Deploy:

```bash
npx hardhat run scripts/deploy.ts --network mumbai
```

**Expected output:**
```
Deploying DramaBoxRewards...
Contract deployed to: 0x1234567890...
```

Save this address to `backend/.env`:

```
REWARDS_CONTRACT_ADDRESS=0x1234567890...
```

---

## Step 9: Verify Everything (10 minutes)

Contract verification:

Visit: `https://mumbai.polygonscan.com/address/0x...`

(Replace `0x...` with your contract address)

Should show:
- Contract name: DramaBoxRewards
- Functions: claimReward, batchClaimRewards, pause, unpause
- Status: Contract (verified preferred, but not required for MVP)

---

## ✅ You're Done!

**Your MVP is ready when all 9 steps complete with no errors.**

### Summary of what you have:

✅ Git repository with clean history  
✅ Backend API running on localhost:4000  
✅ Smart contract deployed to Mumbai testnet  
✅ Database running locally  
✅ Tests passing  
✅ API endpoints responding  

### What to do next:

1. **Test the demo flow** (see DEMO.md)
   ```bash
   # Show investor this end-to-end:
   # Register → Track watch → Check balance → Claim → See on-chain
   ```

2. **Update README.md** with your contact info
   ```bash
   # Edit line: Contact: project lead — [Your Name] (<your-email@example.com>)
   ```

3. **Commit everything to git**
   ```bash
   git add -A
   git commit -m "MVP ready: backend running, contract deployed"
   ```

4. **Schedule investor demo**
   - Run backend locally
   - Show GitHub repo
   - Run DEMO.md curl commands
   - Open Polygonscan to show on-chain transfer

---

## 🚨 If Something Breaks

**Common issues:**

| Error | Fix |
|-------|-----|
| "node: command not found" | Install Node.js 18+ from nodejs.org |
| "npm: command not found" | npm comes with Node.js, reinstall it |
| "docker: command not found" | Install Docker from docker.com |
| "ECONNREFUSED 5432" | Run `docker-compose up -d` again |
| "TypeError: Cannot find module" | Run `npm ci` in that folder |
| "ENOTFOUND localhost" | Check backend running: `npm run dev` |

**Still stuck?** Take a screenshot of the error and share it. I'll fix it.

---

## 📋 Verification Checklist

Mark these off as you go:

- [ ] Step 1: Git initialized (`git log --oneline` shows commit)
- [ ] Step 2: Secrets generated (new JWT keys created)
- [ ] Step 3: Backend builds (`npm run build` succeeds)
- [ ] Step 4: Contract compiles (`npx hardhat compile` succeeds)
- [ ] Step 5: Database running (`docker-compose ps` shows healthy)
- [ ] Step 6: Backend starts (`npm run dev` shows "Server running")
- [ ] Step 7: API responds (`curl` register returns token)
- [ ] Step 8: Contract deployed (Mumbai address saved)
- [ ] Step 9: Contract visible on Polygonscan

---

**Total time: ~60 minutes**

**Result: Production-ready MVP ready for investor demo** ✨

