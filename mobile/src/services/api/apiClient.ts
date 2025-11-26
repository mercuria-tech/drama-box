import axios, {AxiosInstance, AxiosError} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import {retryWithBackoff, isRetryableError, parseApiError} from '../../utils/errorHandler';
import type {
  // Auth
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  // Content
  Series,
  Episode,
  SearchResult,
  SeriesListQuery,
  // Watch
  TrackWatchRequest,
  TrackWatchResponse,
  UnlockEpisodeRequest,
  UnlockEpisodeResponse,
  WatchHistory,
  WatchHistoryQuery,
  // Crypto
  CryptoBalance,
  ClaimCryptoRequest,
  ClaimCryptoResponse,
  CryptoHistory,
  CryptoHistoryQuery,
  // Monetization
  CoinPackage,
  PurchaseCoinsRequest,
  PurchaseCoinsResponse,
  SubscriptionPlan,
  SubscriptionStatus,
  // Profile
  UserProfile,
  UpdateProfileRequest,
  UpdateProfileResponse,
  UserStats,
  // Referral
  ReferralCode,
  ReferralStats,
  ShareReferralRequest,
  // Common
  ApiResponse,
  PaginatedResponse,
} from '../../types/api';

const API_BASE_URL = __DEV__
  ? 'http://localhost:4000/api/v1'
  : 'https://api.dramabox.com/api/v1';

/**
 * Comprehensive DramaBox Mobile API Client
 * Fully typed, with retry logic, token management, and error handling
 */
class ApiClient {
  private client: AxiosInstance;
  private deviceId: string = '';
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.initializeInterceptors();
    this.initializeDeviceId();
  }

  /**
   * Initialize device ID on startup
   */
  private async initializeDeviceId(): Promise<void> {
    try {
      this.deviceId = await DeviceInfo.getUniqueId();
    } catch (error) {
      console.warn('Failed to get device ID:', error);
      this.deviceId = 'unknown-device';
    }
  }

  /**
   * Request interceptor to add auth token
   */
  private initializeInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      async config => {
        const token = await AsyncStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => Promise.reject(error),
    );

    // Response interceptor for token refresh and error handling
    this.client.interceptors.response.use(
      response => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        // Handle 401 Unauthorized with token refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // Queue request until token refresh completes
            return new Promise(resolve => {
              this.refreshSubscribers.push((token: string) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(this.client(originalRequest));
              });
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshToken = await AsyncStorage.getItem('refreshToken');
            if (!refreshToken) {
              throw new Error('No refresh token available');
            }

            const response = await axios.post<RefreshTokenResponse>(
              `${API_BASE_URL}/auth/refresh-token`,
              {
                refreshToken,
                deviceId: this.deviceId,
              },
            );

            const {accessToken} = response.data.tokens;
            await AsyncStorage.setItem('accessToken', accessToken);

            // Notify all queued requests
            this.refreshSubscribers.forEach(callback => callback(accessToken));
            this.refreshSubscribers = [];

            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            // Refresh failed, logout user
            await AsyncStorage.removeItem('accessToken');
            await AsyncStorage.removeItem('refreshToken');
            await AsyncStorage.removeItem('user');

            // Emit logout event (app should listen and navigate to login)
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      },
    );
  }

  get instance(): AxiosInstance {
    return this.client;
  }

  // ============================================================================
  // AUTH ENDPOINTS
  // ============================================================================

  /**
   * Register a new user
   */
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    return retryWithBackoff(async () => {
      const deviceId = await DeviceInfo.getUniqueId();
      const response = await this.client.post<ApiResponse<RegisterResponse>>(
        '/auth/register',
        {
          ...data,
          deviceId,
        },
      );
      return response.data.data!;
    });
  }

  /**
   * Login user
   */
  async login(data: LoginRequest): Promise<LoginResponse> {
    return retryWithBackoff(async () => {
      const deviceId = await DeviceInfo.getUniqueId();
      const response = await this.client.post<ApiResponse<LoginResponse>>(
        '/auth/login',
        {
          ...data,
          deviceId,
        },
      );
      return response.data.data!;
    });
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await this.client.post('/auth/logout', {
        deviceId: this.deviceId,
      });
    } finally {
      await AsyncStorage.removeItem('accessToken');
      await AsyncStorage.removeItem('refreshToken');
      await AsyncStorage.removeItem('user');
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    const response = await this.client.post<ApiResponse<RefreshTokenResponse>>(
      '/auth/refresh-token',
      {
        refreshToken,
        deviceId: this.deviceId,
      },
    );
    return response.data.data!;
  }

  // ============================================================================
  // CONTENT ENDPOINTS
  // ============================================================================

  /**
   * Get list of series with optional filters
   */
  async getSeriesList(query?: SeriesListQuery): Promise<PaginatedResponse<Series>> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<PaginatedResponse<Series>>(
        '/content/series',
        {params: query},
      );
      return response.data;
    });
  }

  /**
   * Get series details by ID
   */
  async getSeriesDetail(seriesId: string): Promise<Series & {episodes: Episode[]}> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<Series & {episodes: Episode[]}>>(
        `/content/series/${seriesId}`,
      );
      return response.data.data!;
    });
  }

  /**
   * Get episodes for a series
   */
  async getEpisodes(
    seriesId: string,
    page: number = 1,
    pageSize: number = 10,
  ): Promise<PaginatedResponse<Episode>> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<PaginatedResponse<Episode>>(
        `/content/series/${seriesId}/episodes`,
        {params: {page, pageSize}},
      );
      return response.data;
    });
  }

  /**
   * Get episode details
   */
  async getEpisodeDetail(episodeId: string): Promise<Episode> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<Episode>>(
        `/content/episodes/${episodeId}`,
      );
      return response.data.data!;
    });
  }

  /**
   * Search content by query
   */
  async searchContent(
    query: string,
    page: number = 1,
    pageSize: number = 10,
  ): Promise<PaginatedResponse<SearchResult>> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<PaginatedResponse<SearchResult>>(
        '/content/search',
        {params: {query, page, pageSize}},
      );
      return response.data;
    });
  }

  // ============================================================================
  // WATCH ENDPOINTS
  // ============================================================================

  /**
   * Track watch progress for an episode
   */
  async trackWatch(data: TrackWatchRequest): Promise<TrackWatchResponse> {
    return retryWithBackoff(async () => {
      const response = await this.client.post<ApiResponse<TrackWatchResponse>>(
        '/watch/track',
        data,
      );
      return response.data.data!;
    });
  }

  /**
   * Unlock an episode (premium unlock)
   */
  async unlockEpisode(data: UnlockEpisodeRequest): Promise<UnlockEpisodeResponse> {
    return retryWithBackoff(async () => {
      const response = await this.client.post<ApiResponse<UnlockEpisodeResponse>>(
        '/watch/unlock',
        data,
      );
      return response.data.data!;
    });
  }

  /**
   * Get user's watch history
   */
  async getWatchHistory(
    query?: WatchHistoryQuery,
  ): Promise<PaginatedResponse<WatchHistory>> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<PaginatedResponse<WatchHistory>>(
        '/watch/history',
        {params: query},
      );
      return response.data;
    });
  }

  /**
   * Get recommended episodes
   */
  async getRecommendations(limit: number = 10): Promise<Episode[]> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<Episode[]>>(
        '/watch/recommendations',
        {params: {limit}},
      );
      return response.data.data!;
    });
  }

  // ============================================================================
  // CRYPTO ENDPOINTS
  // ============================================================================

  /**
   * Get USDT balance and pending claims
   */
  async getCryptoBalance(): Promise<CryptoBalance> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<CryptoBalance>>(
        '/crypto/balance',
      );
      return response.data.data!;
    });
  }

  /**
   * Claim earned USDT
   */
  async claimCrypto(data: ClaimCryptoRequest): Promise<ClaimCryptoResponse> {
    return retryWithBackoff(async () => {
      const response = await this.client.post<ApiResponse<ClaimCryptoResponse>>(
        '/crypto/claim',
        data,
      );
      return response.data.data!;
    });
  }

  /**
   * Get crypto transaction history
   */
  async getCryptoHistory(
    query?: CryptoHistoryQuery,
  ): Promise<PaginatedResponse<CryptoHistory>> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<PaginatedResponse<CryptoHistory>>(
        '/crypto/history',
        {params: query},
      );
      return response.data;
    });
  }

  // ============================================================================
  // MONETIZATION ENDPOINTS
  // ============================================================================

  /**
   * Get available coin packages
   */
  async getCoinPackages(): Promise<CoinPackage[]> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<CoinPackage[]>>(
        '/monetization/coins/packages',
      );
      return response.data.data!;
    });
  }

  /**
   * Purchase coins with payment method
   */
  async purchaseCoins(data: PurchaseCoinsRequest): Promise<PurchaseCoinsResponse> {
    return retryWithBackoff(async () => {
      const response = await this.client.post<ApiResponse<PurchaseCoinsResponse>>(
        '/monetization/coins/purchase',
        data,
      );
      return response.data.data!;
    });
  }

  /**
   * Get available subscription plans
   */
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<SubscriptionPlan[]>>(
        '/monetization/subscriptions/plans',
      );
      return response.data.data!;
    });
  }

  /**
   * Subscribe to a plan
   */
  async subscribe(planId: string): Promise<SubscriptionStatus> {
    return retryWithBackoff(async () => {
      const response = await this.client.post<ApiResponse<SubscriptionStatus>>(
        '/monetization/subscriptions/subscribe',
        {planId},
      );
      return response.data.data!;
    });
  }

  /**
   * Get current subscription status
   */
  async getSubscriptionStatus(): Promise<SubscriptionStatus | null> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<SubscriptionStatus | null>>(
        '/monetization/subscriptions/status',
      );
      return response.data.data ?? null;
    });
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(): Promise<{success: boolean}> {
    return retryWithBackoff(async () => {
      const response = await this.client.post<ApiResponse<{success: boolean}>>(
        '/monetization/subscriptions/cancel',
      );
      return response.data.data!;
    });
  }

  // ============================================================================
  // PROFILE ENDPOINTS
  // ============================================================================

  /**
   * Get user profile
   */
  async getProfile(): Promise<UserProfile> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<UserProfile>>(
        '/profile/me',
      );
      return response.data.data!;
    });
  }

  /**
   * Update user profile
   */
  async updateProfile(data: UpdateProfileRequest): Promise<UpdateProfileResponse> {
    return retryWithBackoff(async () => {
      const response = await this.client.put<ApiResponse<UpdateProfileResponse>>(
        '/profile/me',
        data,
      );
      return response.data.data!;
    });
  }

  /**
   * Get user statistics
   */
  async getUserStats(): Promise<UserStats> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<UserStats>>(
        '/profile/stats',
      );
      return response.data.data!;
    });
  }

  // ============================================================================
  // REFERRAL ENDPOINTS
  // ============================================================================

  /**
   * Get or create referral code
   */
  async getReferralCode(): Promise<ReferralCode> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<ReferralCode>>(
        '/referral/code',
      );
      return response.data.data!;
    });
  }

  /**
   * Get referral statistics
   */
  async getReferralStats(): Promise<ReferralStats> {
    return retryWithBackoff(async () => {
      const response = await this.client.get<ApiResponse<ReferralStats>>(
        '/referral/stats',
      );
      return response.data.data!;
    });
  }

  /**
   * Share referral code to platform
   */
  async shareReferral(data: ShareReferralRequest): Promise<{success: boolean}> {
    // This is a local operation that doesn't require API call
    // But we track it server-side when the link is used
    return {success: true};
  }

  /**
   * Join with referral code
   */
  async joinWithReferral(
    data: RegisterRequest & {referralCode?: string},
  ): Promise<RegisterResponse> {
    return retryWithBackoff(async () => {
      const deviceId = await DeviceInfo.getUniqueId();
      const response = await this.client.post<ApiResponse<RegisterResponse>>(
        '/referral/join',
        {
          ...data,
          deviceId,
        },
      );
      return response.data.data!;
    });
  }
}

export const apiClient = new ApiClient();

