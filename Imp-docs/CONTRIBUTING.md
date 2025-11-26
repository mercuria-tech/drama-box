# Contributing to DramaBox

Thank you for your interest in contributing to the DramaBox watch-to-earn platform! This guide explains how to set up your development environment, write code, and submit changes.

---

## Code of Conduct

- Be respectful and constructive in all communications
- Welcome contributors from all backgrounds and experiences
- Report Code of Conduct violations to: [your-email@example.com]

---

## Getting Started

### Prerequisites

- Node.js 18+ (LTS recommended)
- npm/pnpm or yarn
- Docker (optional, for local database/cache)
- Git 2.0+

### 1. Fork & Clone

```bash
git clone https://github.com/yourusername/DARAMA-BOX.git
cd DARAMA-BOX
```

### 2. Install Dependencies

```bash
# Backend
cd backend
npm ci
cd ..

# Blockchain
cd blockchain
npm ci
cd ..

# Mobile (optional)
cd mobile
npm ci
cd ..
```

### 3. Set up Local Environment

#### Backend

```bash
cd backend
cp env.example .env

# Edit .env with your local settings:
# - DATABASE_URL: Local PostgreSQL or Docker (see docker-compose.yml)
# - JWT_SECRET: Any random string for development
# - POLYGON_RPC_URL: Use Alchemy (free tier) or Infura
# - BLOCKCHAIN_PRIVATE_KEY: Test wallet (not real funds)
# - ZARINPAL_MERCHANT_ID: Leave as placeholder for now

npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The backend API will be available at `http://localhost:3000`.

#### Blockchain

```bash
cd blockchain
cp .env.example .env

# Edit .env:
# - POLYGON_RPC_URL: https://alchemy.com or https://infura.io
# - PRIVATE_KEY: Test wallet key (never commit this)

npx hardhat test
```

#### Database & Cache (Optional, Docker)

```bash
cd docker
docker-compose up -d
# Starts PostgreSQL on port 5432, Redis on port 6379
```

---

## Development Workflow

### Branch Naming

Use descriptive branch names:

```
feature/watch-to-earn-tracking
fix/payment-verification-bug
docs/api-endpoints
refactor/crypto-service
```

### Commit Messages

Follow conventional commits:

```
feat: add claim rewards endpoint
fix: handle USDT non-bool transfer safely
docs: update deployment guide
test: add watch tracking tests
chore: update dependencies
```

### Running Tests

```bash
# Backend unit tests
cd backend && npm test

# Backend watch mode
cd backend && npm run test:watch

# Blockchain smart contract tests
cd blockchain && npx hardhat test

# Blockchain with coverage
cd blockchain && npx hardhat coverage
```

### Code Style

We use **Prettier** (formatting) and **ESLint** (linting):

```bash
cd backend
npm run lint      # Check code style
npm run format    # Auto-fix formatting
```

### Pull Request Process

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and test locally
3. Commit with clear messages: `git commit -m "feat: describe change"`
4. Push to your fork: `git push origin feature/your-feature`
5. Open a pull request to `main` with a clear description:
   - **What:** Describe the change
   - **Why:** Explain the reasoning
   - **How:** How to test the change
   - **Related issue:** Link to issue if applicable

6. Code review (maintainers will review and request changes if needed)
7. Merge once approved

---

## Code Guidelines

### Backend (TypeScript + Express)

**Structure:**

```
src/modules/<feature>/
  ├── <feature>.controller.ts      # Request handlers
  ├── <feature>.routes.ts          # Route definitions
  ├── <feature>.service.ts         # Business logic
  ├── dto/                         # Data validation (Zod)
  ├── types/                       # TypeScript interfaces
  └── __tests__/                   # Unit tests
```

**Example service:**

```typescript
import { ApiError } from '../../middleware/errorHandler';

export class MyService {
  async someAction(input: MyInput): Promise<MyOutput> {
    // Validate input (Zod handles this in routes)
    
    // Query DB
    const result = await prisma.someTable.findUnique({ ... });
    
    if (!result) {
      throw new ApiError(404, 'Resource not found');
    }
    
    // Return result
    return result;
  }
}
```

**Always:**
- Use Zod for request validation
- Throw `ApiError` for expected errors (handled by middleware)
- Use Prisma for DB queries (avoid raw SQL unless necessary)
- Test async operations with proper error handling

### Blockchain (Solidity)

**Guidelines:**

- Use OpenZeppelin contracts (audited, trusted)
- Follow checks-effects-interactions pattern
- Use SafeERC20 for token transfers (safety against non-standard tokens like USDT)
- Add `nonReentrant` guard for state-changing functions that call external code
- Emit events for all state changes (for logging/monitoring)
- Add comprehensive comments for complex logic

**Example:**

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract MyContract {
    using SafeERC20 for IERC20;
    
    event RewardClaimed(address indexed user, uint256 amount);
    
    function claimReward(address user, uint256 amount) external {
        // Checks
        require(user != address(0), "Invalid user");
        require(amount > 0, "Amount must be positive");
        
        // Effects (state change before external call)
        balance[user] -= amount;
        
        // Interactions (external call last)
        token.safeTransfer(user, amount);
        
        emit RewardClaimed(user, amount);
    }
}
```

### Mobile (React Native + TypeScript)

**Structure:**

```
src/
  ├── screens/              # Screen components
  ├── components/           # Reusable UI components
  ├── services/
  │   ├── api/             # API client
  │   └── blockchain/      # Web3 integration
  ├── store/               # Redux slices
  ├── utils/               # Helpers
  └── types/               # TypeScript interfaces
```

**Component example:**

```typescript
import React from 'react';
import { View, Text } from 'react-native';

interface WatchCounterProps {
  earnings: number;
  currency: string;
}

const WatchCounter: React.FC<WatchCounterProps> = ({ earnings, currency }) => {
  return (
    <View>
      <Text style={styles.amount}>
        {earnings} {currency}
      </Text>
    </View>
  );
};

export default WatchCounter;
```

**Always:**
- Use TypeScript for all components and services
- Use Redux for global state (user, wallet, content)
- Use AsyncStorage for local data (secure storage for tokens)
- Test on real devices (iOS + Android)

---

## Security Considerations

### Before Committing

- [ ] No `.env` files or secrets in code
- [ ] No private keys or API keys in strings
- [ ] No hardcoded test passwords

### Environment Variables

```bash
# Good: Use .env file (not in repo)
const apiKey = process.env.API_KEY;

# Bad: Hardcoded secret
const apiKey = 'sk_test_123456789';
```

### Password & Key Management

- Never log passwords or private keys
- Use `process.env` for all secrets
- Rotate secrets if accidentally exposed

### Smart Contract Security

- Use OpenZeppelin libraries (audited)
- Follow security best practices:
  - Checks-effects-interactions pattern
  - SafeERC20 for token transfers
  - ReentrancyGuard for critical functions
  - Explicit access control (onlyOwner, onlyBackend, etc.)

### API Security

- Validate all inputs (Zod)
- Use HTTPS in production
- Hash passwords with bcrypt (cost: 12)
- Return generic error messages (don't leak internal details)

---

## Testing

### Unit Tests

Write tests for business logic:

```typescript
// Backend example (Jest + Supertest)
describe('WatchService', () => {
  it('should calculate reward based on region and duration', async () => {
    const result = await watchService.trackWatch({
      userId: 'user-1',
      episodeId: 'ep-1',
      watchSeconds: 300, // 5 minutes
      currentPosition: 0,
    });
    
    expect(result.earnedCrypto).toBeGreaterThan(0);
  });
});
```

### Integration Tests

Test full flows with real DB (in-memory or test DB):

```typescript
describe('Watch-to-Earn Flow', () => {
  it('should track watch, earn crypto, and allow claim', async () => {
    // 1. Register user
    const user = await registerTestUser();
    
    // 2. Track watch
    await trackWatch(user.id, episodeId, 300);
    
    // 3. Verify earnings
    const balance = await getBalance(user.id);
    expect(balance).toBeGreaterThan(0);
    
    // 4. Claim (mock blockchain)
    const claim = await claimCrypto(user.id, balance);
    expect(claim.success).toBe(true);
  });
});
```

---

## Debugging

### Backend

```bash
# Run with debug output
DEBUG=dramabox:* npm run dev

# Or use Node debugger
node --inspect-brk node_modules/.bin/ts-node-dev src/server.ts
# Then open chrome://inspect in Chrome DevTools
```

### Blockchain

```bash
# Run tests with verbose output
npx hardhat test --verbose

# Run against local node
npx hardhat node
# Then in another terminal:
npx hardhat test --network localhost
```

### Mobile

- Use React DevTools (connect via Metro)
- Use Xcode debugger (iOS)
- Use Android Studio debugger (Android)

---

## Documentation

### When to Write Docs

- New features: Update README or create feature doc
- API changes: Update API docs (Swagger or Postman)
- Deploy changes: Update DEPLOYMENT.md
- Security fixes: Update SECURITY.md

### How to Write Docs

- Use Markdown format
- Include examples and code snippets
- Keep sentences clear and concise
- Link to related docs

---

## Reporting Issues

Found a bug or have a feature request?

1. Check existing issues (GitHub Issues) — maybe it's already reported
2. Create a new issue with:
   - Clear title: `"Bug: Watch tracking not persisting"`
   - Steps to reproduce
   - Expected vs. actual behavior
   - Environment (Node version, OS, browser)
   - Screenshots or logs if applicable

---

## Performance & Scalability

### Database

- Use indexes for frequently queried columns
- Avoid N+1 queries (use Prisma relations smartly)
- Profile slow queries with EXPLAIN ANALYZE

### API

- Implement pagination (don't return all results)
- Use caching (Redis) for static data (series list, coin prices)
- Compress responses (gzip)

### Blockchain

- Batch claims to reduce gas costs
- Use testnet for development (don't deploy to mainnet yet)
- Monitor gas prices and estimate costs

---

## Getting Help

- **Questions?** Ask in GitHub Discussions or team Slack
- **Bug report?** Create a GitHub Issue with reproduction steps
- **Security issue?** Email [security@example.com] (don't publish publicly)

---

## Reviewers & Maintainers

- Backend: @backend-lead
- Blockchain: @blockchain-lead
- Mobile: @mobile-lead

---

Thank you for contributing to DramaBox! 🎬💰
