import crypto from 'crypto';
import { ethers } from 'ethers';
import { env } from '../config/env';

const ALGORITHM = 'aes-256-gcm';

const deriveKey = () => {
  return crypto.createHash('sha256').update(env.WALLET_ENCRYPTION_KEY).digest();
};

export const createEncryptedWallet = () => {
  const wallet = ethers.Wallet.createRandom();
  const iv = crypto.randomBytes(12);
  const key = deriveKey();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(wallet.privateKey, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const payload = Buffer.concat([iv, authTag, encrypted]).toString('base64');

  return {
    address: wallet.address,
    encryptedPrivateKey: payload,
  };
};

export const decryptPrivateKey = (payload: string): string => {
  const buffer = Buffer.from(payload, 'base64');
  const iv = buffer.subarray(0, 12);
  const authTag = buffer.subarray(12, 28);
  const encrypted = buffer.subarray(28);
  const key = deriveKey();
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString('utf8');
};

