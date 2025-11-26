import type { User } from '../../../generated/prisma/client';
import { CryptoService } from '../crypto.service';
import prisma from '../../../db/prisma';
import { ApiError } from '../../../middleware/errorHandler';

jest.mock('../../../db/prisma', () => ({
  user: {
    findUnique: jest.fn(),
  },
  transaction: {
    create: jest.fn(),
    findMany: jest.fn(),
  },
  $transaction: jest.fn(),
}));

jest.mock('../../services/blockchain/contractService', () => ({
  contractService: {
    claimReward: jest.fn(),
  },
}));

const mockUser = {
  id: 'user-1',
  email: 'test@dramabox.tv',
  walletAddress: '0x1234567890123456789012345678901234567890',
  cryptoBalance: 5.5,
  countryCode: 'IR',
  createdAt: new Date(),
  updatedAt: new Date(),
} as unknown as User;

describe('CryptoService', () => {
  const cryptoService = new CryptoService();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getBalance', () => {
    it('should return user crypto balance', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await cryptoService.getBalance('user-1');

      expect(result.balance).toBe(5.5);
      expect(result.currency).toBe('USDT');
      expect(result.userId).toBe('user-1');
    });

    it('should throw error if user not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(cryptoService.getBalance('nonexistent')).rejects.toThrow(ApiError);
    });

    it('should return zero balance for new user', async () => {
      const newUser = { ...mockUser, cryptoBalance: 0 };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(newUser);

      const result = await cryptoService.getBalance('user-1');

      expect(result.balance).toBe(0);
    });
  });

  describe('claimCrypto', () => {
    it('should successfully claim crypto above minimum threshold', async () => {
      const claimAmount = 1.5;

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.$transaction as jest.Mock).mockResolvedValue([{}, {}]);

      // Mock the processBlockchainClaim by providing a mock tx hash
      jest.spyOn(cryptoService as any, 'processBlockchainClaim').mockResolvedValue('0xabcd1234');

      const result = await cryptoService.claimCrypto({
        userId: 'user-1',
        amount: claimAmount,
      });

      expect(result.success).toBe(true);
      expect(result.txHash).toBe('0xabcd1234');
      expect(result.amount).toBe(claimAmount);
    });

    it('should return error if claiming below minimum ($1)', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await cryptoService.claimCrypto({
        userId: 'user-1',
        amount: 0.5,
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Minimum claim amount');
    });

    it('should return error if insufficient balance', async () => {
      const userWithLowBalance = { ...mockUser, cryptoBalance: 0.3 };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(userWithLowBalance);

      const result = await cryptoService.claimCrypto({
        userId: 'user-1',
        amount: 1.0,
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Insufficient balance');
    });

    it('should throw error if user not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        cryptoService.claimCrypto({
          userId: 'nonexistent',
          amount: 1.0,
        })
      ).rejects.toThrow(ApiError);
    });

    it('should record transaction with tx hash', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.$transaction as jest.Mock).mockResolvedValue([{}, {}]);

      jest.spyOn(cryptoService as any, 'processBlockchainClaim').mockResolvedValue('0xmocked123');

      await cryptoService.claimCrypto({
        userId: 'user-1',
        amount: 2.0,
      });

      expect(prisma.$transaction).toHaveBeenCalled();
    });
  });

  describe('getHistory', () => {
    it('should return crypto transaction history', async () => {
      const mockTransactions = [
        {
          id: 'tx-1',
          userId: 'user-1',
          type: 'claim',
          amount: { toString: () => '1.5' },
          currency: 'USDT',
          description: 'Claimed 1.5 USDT',
          txHash: '0xabcd1234',
          createdAt: new Date(),
        },
        {
          id: 'tx-2',
          userId: 'user-1',
          type: 'claim',
          amount: { toString: () => '2.0' },
          currency: 'USDT',
          description: 'Claimed 2.0 USDT',
          txHash: '0xdef56789',
          createdAt: new Date(),
        },
      ];

      (prisma.transaction.findMany as jest.Mock).mockResolvedValue(mockTransactions);

      const result = await cryptoService.getHistory('user-1');

      expect(result).toHaveLength(2);
      expect(result[0].type).toBe('claim');
      expect(result[0].currency).toBe('USDT');
      expect(prisma.transaction.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', currency: 'USDT' },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });
    });

    it('should handle empty history', async () => {
      (prisma.transaction.findMany as jest.Mock).mockResolvedValue([]);

      const result = await cryptoService.getHistory('user-1');

      expect(result).toHaveLength(0);
    });

    it('should filter by USDT currency only', async () => {
      await cryptoService.getHistory('user-1');

      expect(prisma.transaction.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-1', currency: 'USDT' },
        })
      );
    });

    it('should return transactions ordered by date descending', async () => {
      (prisma.transaction.findMany as jest.Mock).mockResolvedValue([]);

      await cryptoService.getHistory('user-1');

      expect(prisma.transaction.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        })
      );
    });

    it('should limit to last 100 transactions', async () => {
      (prisma.transaction.findMany as jest.Mock).mockResolvedValue([]);

      await cryptoService.getHistory('user-1');

      expect(prisma.transaction.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 100,
        })
      );
    });
  });
});
