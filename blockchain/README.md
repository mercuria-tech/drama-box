# DramaBox Blockchain Smart Contracts

Smart contracts for USDT rewards distribution on Polygon network.

## Overview

The `DramaBoxRewards` contract handles the distribution of USDT cryptocurrency rewards to users who watch content on the DramaBox platform.

### Features

- **Minimum Claim:** $1 USDT (enforced on-chain)
- **Backend Authorization:** Only authorized backend can trigger claims
- **Batch Claims:** Support for batch processing multiple claims
- **Security:** Uses OpenZeppelin's Ownable and ReentrancyGuard
- **Transparency:** All claims are logged as events

## Contract Details

### DramaBoxRewards.sol

Main contract for reward distribution.

**Key Functions:**
- `claimReward(address user, uint256 amount)` - Claim USDT for a single user
- `batchClaimRewards(address[] users, uint256[] amounts)` - Batch claim for multiple users
- `updateBackendAddress(address newBackend)` - Update authorized backend (owner only)
- `emergencyWithdraw(uint256 amount, address to)` - Emergency withdrawal (owner only)

**Events:**
- `RewardClaimed(address indexed user, uint256 amount, uint256 timestamp)`

## Setup

### Prerequisites

- Node.js 18+
- Hardhat
- Polygon testnet MATIC for gas fees
- USDT tokens for contract funding

### Installation

```bash
npm install
```

### Configuration

1. Copy `.env.example` to `.env`
2. Set your private key (deployer account with MATIC)
3. Set backend address (authorized to call claimReward)
4. Set RPC URLs and API keys

```env
PRIVATE_KEY=your_private_key
BACKEND_ADDRESS=0x...
POLYGON_MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
POLYGONSCAN_API_KEY=your_api_key
```

## Development

### Compile Contracts

```bash
npm run compile
```

### Run Tests

```bash
npm run test
```

### Deploy to Mumbai Testnet

```bash
npm run deploy:mumbai
```

### Deploy to Polygon Mainnet

```bash
npm run deploy:polygon
```

### Verify Contract

After deployment, verify on Polygonscan:

```bash
npm run verify
```

## Deployment Steps

1. **Deploy Contract:**
   ```bash
   npm run deploy:mumbai
   ```
   Save the deployed contract address.

2. **Fund Contract:**
   Transfer USDT tokens to the contract address (minimum for testing).

3. **Update Backend Address:**
   ```javascript
   await rewards.updateBackendAddress(BACKEND_ADDRESS);
   ```

4. **Update Backend .env:**
   ```env
   REWARDS_CONTRACT_ADDRESS=0x...
   BLOCKCHAIN_PRIVATE_KEY=backend_private_key
   POLYGON_MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
   ```

## Integration with Backend

The backend's `crypto.service.ts` uses `contractService` to interact with the deployed contract:

```typescript
import { contractService } from './services/blockchain/contractService';

// Claim rewards
const txHash = await contractService.claimReward(userWallet, amount);
```

## Security Considerations

1. **Private Key Security:** Never commit private keys. Use environment variables.
2. **Backend Authorization:** Only the authorized backend address can trigger claims.
3. **Minimum Claim:** Enforced on-chain to prevent dust attacks.
4. **Reentrancy Protection:** Uses OpenZeppelin's ReentrancyGuard.
5. **Access Control:** Owner-only functions for critical operations.

## Testing

The test suite includes:
- Deployment verification
- Claim functionality
- Minimum amount enforcement
- Authorization checks
- Batch claims
- Admin functions

Run tests:
```bash
npm run test
```

## Network Addresses

### Polygon Mumbai (Testnet)
- USDT: `0x0FA8781a83E46826621b3BC094Ea2A0212e71B23`
- Chain ID: 80001

### Polygon Mainnet
- USDT: `0xc2132D05D31c914a87C6611C10748AEb04B58e8F`
- Chain ID: 137

## License

MIT

