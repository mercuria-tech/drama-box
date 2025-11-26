import type { User } from '../../../generated/prisma/client';
import authService from '../auth.service';
import prisma from '../../../db/prisma';
import * as passwordUtils from '../../../utils/password';
import * as walletUtils from '../../../utils/wallet';
import * as jwtUtils from '../../../utils/jwt';
import { ApiError } from '../../../middleware/errorHandler';

jest.mock('../../../db/prisma', () => ({
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  userSession: {
    deleteMany: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
  },
}));

jest.mock('../../../utils/password', () => ({
  hashPassword: jest.fn(),
  comparePassword: jest.fn(),
}));

jest.mock('../../../utils/wallet', () => ({
  createEncryptedWallet: jest.fn(),
}));

jest.mock('../../../utils/jwt', () => ({
  signAccessToken: jest.fn(),
  signRefreshToken: jest.fn(),
  verifyRefreshToken: jest.fn(),
}));

const mockUser = {
  id: 'user-1',
  email: 'demo@dramabox.tv',
  phone: '+989999999',
  passwordHash: 'hashed',
  countryCode: 'IR',
  language: 'fa',
  walletAddress: '0x123',
  walletEncryptedPrivate: 'encrypted',
  coinsBalance: 100,
  cryptoBalance: 0,
  subscriptionTier: 'free',
  subscriptionExpires: null,
  createdAt: new Date(),
  updatedAt: new Date(),
} as unknown as User;

const mockUserPhone = mockUser.phone ?? undefined;
const mockUserEmail = mockUser.email ?? 'demo@dramabox.tv';

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('creates a user and session tokens', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (passwordUtils.hashPassword as jest.Mock).mockResolvedValue('hashed-password');
      (walletUtils.createEncryptedWallet as jest.Mock).mockReturnValue({
        address: '0xWallet',
        encryptedPrivateKey: 'secret',
      });
      (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);
      (jwtUtils.signAccessToken as jest.Mock).mockReturnValue('access-token');
      (jwtUtils.signRefreshToken as jest.Mock).mockReturnValue('refresh-token');

      const result = await authService.register({
        email: mockUserEmail,
        password: 'Password1',
        phone: mockUserPhone,
        countryCode: 'IR',
        language: 'fa',
        deviceId: 'ios-device',
        fingerprint: 'fingerprint-hash',
      });

      expect(prisma.user.create).toHaveBeenCalled();
      expect(prisma.userSession.create).toHaveBeenCalled();
      expect(result.tokens.accessToken).toBe('access-token');
      expect(result.user.email).toBe(mockUserEmail);
    });

    it('throws conflict if email exists', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      await expect(
        authService.register({
          email: mockUserEmail,
          password: 'Password1',
          phone: mockUserPhone,
          countryCode: 'IR',
          language: 'fa',
          deviceId: 'ios-device',
          fingerprint: 'fingerprint',
        }),
      ).rejects.toBeInstanceOf(ApiError);
    });
  });

  describe('login', () => {
    it('fails with invalid credentials', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (passwordUtils.comparePassword as jest.Mock).mockResolvedValue(false);

      await expect(
        authService.login({
          email: mockUserEmail,
          password: 'BadPassword',
          deviceId: 'android',
          fingerprint: 'fingerprint',
        }),
      ).rejects.toBeInstanceOf(ApiError);
    });
  });

  describe('refresh', () => {
    it('throws if session missing', async () => {
      (jwtUtils.verifyRefreshToken as jest.Mock).mockReturnValue({ sub: mockUser.id, deviceId: 'ios-device' });
      (prisma.userSession.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.refresh({
          refreshToken: 'refresh-token',
          deviceId: 'ios-device',
        }),
      ).rejects.toBeInstanceOf(ApiError);
    });
  });
});

