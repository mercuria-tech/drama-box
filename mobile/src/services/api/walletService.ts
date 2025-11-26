import {apiClient} from './apiClient';

export const walletService = {
  getCoinsBalance: async (userId: string): Promise<number> => {
    const response = await apiClient.instance.get(`/profile/${userId}`);
    return response.data.coinsBalance;
  },

  getCryptoBalance: async (userId: string) => {
    const response = await apiClient.instance.get(`/crypto/balance/${userId}`);
    return response.data;
  },

  getTransactions: async (userId: string) => {
    const response = await apiClient.instance.get(
      `/crypto/history/${userId}`,
    );
    return response.data;
  },

  claimCrypto: async (userId: string, amount: number) => {
    const response = await apiClient.instance.post('/crypto/claim', {
      userId,
      amount,
    });
    return response.data;
  },

  getCoinPackages: async (countryCode: string) => {
    const response = await apiClient.instance.get('/coins/packages', {
      params: {country: countryCode},
    });
    return response.data;
  },

  purchaseCoins: async (
    userId: string,
    packageId: string,
    paymentMethod: string,
  ) => {
    const response = await apiClient.instance.post('/coins/purchase', {
      userId,
      packageId,
      paymentMethod,
    });
    return response.data;
  },
};

