import { Prisma } from '../../generated/prisma/client';
const { Decimal } = Prisma;
import prisma from '../../db/prisma';
import { ApiError } from '../../middleware/errorHandler';
import type {
  CryptoBalance,
  ClaimCryptoInput,
  ClaimCryptoResult,
  CryptoTransaction,
} from './types/crypto.types';
import { ethers } from 'ethers';

const MIN_CLAIM_AMOUNT = 1.0; // $1 minimum as per PRD

export class CryptoService {
  async getBalance(userId: string): Promise<CryptoBalance> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return {
      userId: user.id,
      balance: Number(user.cryptoBalance),
      currency: 'USDT',
    };
  }

  async claimCrypto(payload: ClaimCryptoInput): Promise<ClaimCryptoResult> {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const balance = Number(user.cryptoBalance);

    if (balance < MIN_CLAIM_AMOUNT) {
      return {
        success: false,
        error: `Minimum claim amount is ${MIN_CLAIM_AMOUNT} USDT. Current balance: ${balance} USDT`,
      };
    }

    if (payload.amount > balance) {
      return {
        success: false,
        error: 'Insufficient balance',
      };
    }

    if (payload.amount < MIN_CLAIM_AMOUNT) {
      return {
        success: false,
        error: `Minimum claim amount is ${MIN_CLAIM_AMOUNT} USDT`,
      };
    }

    // In production, this would interact with Polygon smart contract
    // For MVP, we simulate the transaction
    const txHash = await this.processBlockchainClaim(
      user.walletAddress!,
      payload.amount
    );

    // Deduct from user balance and record transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { id: payload.userId },
        data: {
          cryptoBalance: {
            decrement: payload.amount,
          },
        },
      }),
      prisma.transaction.create({
        data: {
          userId: payload.userId,
          type: 'claim',
          amount: new Decimal(payload.amount),
          currency: 'USDT',
          description: `Claimed ${payload.amount} USDT`,
          txHash,
        },
      }),
    ]);

    return {
      success: true,
      txHash,
      amount: payload.amount,
    };
  }

  async getHistory(userId: string): Promise<CryptoTransaction[]> {
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        currency: 'USDT',
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 100,
    });

    return transactions.map((tx: (typeof transactions)[number]) => ({
      id: tx.id,
      type: tx.type,
      amount: Number(tx.amount),
      currency: tx.currency,
      description: tx.description,
      txHash: tx.txHash,
      createdAt: tx.createdAt,
    }));
  }

  private async processBlockchainClaim(
    walletAddress: string,
    amount: number
  ): Promise<string> {
    // Use contract service for actual blockchain interaction
    try {
      const {contractService} = await import('../../services/blockchain/contractService');
      return await contractService.claimReward(walletAddress, amount);
    } catch (error: any) {
      // Fallback to mock in development if contract not configured
      if (process.env.NODE_ENV === 'development' && error.message.includes('not set')) {
        console.warn('Blockchain not configured, using mock transaction');
        const mockTxHash = `0x${Buffer.from(`${walletAddress}${Date.now()}${amount}`)
          .toString('hex')
          .substring(0, 64)}`;
        return mockTxHash;
      }
      throw error;
    }
  }
}

const cryptoService = new CryptoService();

export default cryptoService;

