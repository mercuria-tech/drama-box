import {apiClient} from './apiClient';

export interface RegisterPayload {
  email: string;
  password: string;
  countryCode: string;
  language: string;
  phone?: string;
  deviceId: string;
  fingerprint?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  deviceId: string;
  fingerprint?: string;
}

export const authService = {
  register: async (payload: RegisterPayload) => {
    const response = await apiClient.instance.post('/auth/register', payload);
    return response.data;
  },

  login: async (payload: LoginPayload) => {
    const response = await apiClient.instance.post('/auth/login', payload);
    return response.data;
  },

  refreshToken: async (refreshToken: string, deviceId: string) => {
    const response = await apiClient.instance.post('/auth/refresh-token', {
      refreshToken,
      deviceId,
    });
    return response.data;
  },
};

