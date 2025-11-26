import {apiClient} from './apiClient';

export const referralService = {
  getStats: async (userId: string) => {
    const response = await apiClient.instance.get(`/referrals/${userId}`);
    return response.data;
  },
};

