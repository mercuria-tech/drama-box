import {ethers} from 'ethers';
import {env} from '../../config/env';

// Contract ABI (minimal interface for claimReward)
const CONTRACT_ABI = [
  'function claimReward(address user, uint256 amount) external',
  'function batchClaimRewards(address[] calldata users, uint256[] calldata amounts) external',
  'function getContractBalance() external view returns (uint256)',
  'function getUserTotalClaimed(address user) external view returns (uint256)',
  'event RewardClaimed(address indexed user, uint256 amount, uint256 timestamp)',
];

export class ContractService {
  private provider: ethers.JsonRpcProvider;
  private contract: ethers.Contract;
  private wallet: ethers.Wallet;

  constructor() {
    // Polygon Mumbai testnet RPC
    const rpcUrl =
      env.NODE_ENV === 'production'
        ? env.POLYGON_MAINNET_RPC_URL || 'https://polygon-rpc.com'
        : env.POLYGON_MUMBAI_RPC_URL ||
          'https://rpc-mumbai.maticvigil.com';

    this.provider = new ethers.JsonRpcProvider(rpcUrl);

    // Backend wallet (authorized to call claimReward)
    const privateKey = env.BLOCKCHAIN_PRIVATE_KEY;
    if (!privateKey) {
      throw new Error('BLOCKCHAIN_PRIVATE_KEY not set in environment');
    }

    this.wallet = new ethers.Wallet(privateKey, this.provider);

    // Contract address (set after deployment)
    const contractAddress = env.REWARDS_CONTRACT_ADDRESS;
    if (!contractAddress) {
      throw new Error('REWARDS_CONTRACT_ADDRESS not set in environment');
    }

    this.contract = new ethers.Contract(
      contractAddress,
      CONTRACT_ABI,
      this.wallet,
    );
  }

  /**
   * Claim USDT rewards for a user
   * @param userAddress User's wallet address
   * @param amount Amount in USDT (6 decimals)
   * @returns Transaction hash
   */
  async claimReward(
    userAddress: string,
    amount: number,
  ): Promise<string> {
    // Convert amount to USDT (6 decimals)
    const amountWei = ethers.parseUnits(amount.toString(), 6);

    try {
      const tx = await this.contract.claimReward(userAddress, amountWei);
      const receipt = await tx.wait();

      return receipt.hash;
    } catch (error: any) {
      throw new Error(`Blockchain claim failed: ${error.message}`);
    }
  }

  /**
   * Batch claim rewards for multiple users
   * @param claims Array of {userAddress, amount}
   * @returns Transaction hash
   */
  async batchClaimRewards(
    claims: Array<{userAddress: string; amount: number}>,
  ): Promise<string> {
    const users = claims.map(c => c.userAddress);
    const amounts = claims.map(c =>
      ethers.parseUnits(c.amount.toString(), 6),
    );

    try {
      const tx = await this.contract.batchClaimRewards(users, amounts);
      const receipt = await tx.wait();

      return receipt.hash;
    } catch (error: any) {
      throw new Error(`Blockchain batch claim failed: ${error.message}`);
    }
  }

  /**
   * Get contract USDT balance
   * @returns Balance in USDT (6 decimals)
   */
  async getContractBalance(): Promise<number> {
    try {
      const balance = await this.contract.getContractBalance();
      return parseFloat(ethers.formatUnits(balance, 6));
    } catch (error: any) {
      throw new Error(`Failed to get contract balance: ${error.message}`);
    }
  }

  /**
   * Get total claimed amount for a user
   * @param userAddress User's wallet address
   * @returns Total claimed amount in USDT
   */
  async getUserTotalClaimed(userAddress: string): Promise<number> {
    try {
      const claimed = await this.contract.getUserTotalClaimed(userAddress);
      return parseFloat(ethers.formatUnits(claimed, 6));
    } catch (error: any) {
      throw new Error(
        `Failed to get user total claimed: ${error.message}`,
      );
    }
  }
}

export const contractService = new ContractService();

