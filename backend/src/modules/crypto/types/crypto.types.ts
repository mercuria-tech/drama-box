export interface CryptoBalance {
  userId: string;
  balance: number;
  currency: string;
}

export interface ClaimCryptoInput {
  userId: string;
  amount: number;
}

export interface ClaimCryptoResult {
  success: boolean;
  txHash?: string;
  amount?: number;
  error?: string;
}

export interface CryptoTransaction {
  id: string;
  type: string;
  amount: number;
  currency: string;
  description: string | null;
  txHash: string | null;
  createdAt: Date;
}

