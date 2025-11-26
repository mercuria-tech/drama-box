/**
 * API Response & Request Types for DramaBox Mobile App
 * Auto-generated types matching backend API contracts
 */

// ============================================================================
// COMMON TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
  };
}

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// ============================================================================
// AUTH MODULE
// ============================================================================

export interface RegisterRequest {
  email: string;
  password: string;
  country: string;
  language: string;
  deviceId: string;
}

export interface RegisterResponse {
  user: {
    id: string;
    email: string;
    country: string;
    language: string;
    wallet: string;
    createdAt: string;
  };
  tokens: AuthToken;
}

export interface LoginRequest {
  email: string;
  password: string;
  deviceId: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    country: string;
    language: string;
  };
  tokens: AuthToken;
}

export interface RefreshTokenRequest {
  refreshToken: string;
  deviceId: string;
}

export interface RefreshTokenResponse {
  tokens: AuthToken;
}

// ============================================================================
// CONTENT MODULE
// ============================================================================

export interface Series {
  id: string;
  title: string;
  description: string;
  genre: string;
  coverImageUrl: string;
  language: string;
  releaseDate: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  episodeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Episode {
  id: string;
  seriesId: string;
  number: number;
  title: string;
  description: string;
  videoUrl: string;
  duration: number; // in seconds
  thumbnailUrl?: string;
  releaseDate: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  createdAt: string;
  updatedAt: string;
}

export interface SearchResult {
  id: string;
  title: string;
  description: string;
  type: 'series' | 'episode';
  coverImageUrl: string;
  rating?: number;
}

export interface SeriesListQuery {
  page?: number;
  pageSize?: number;
  language?: string;
  genre?: string;
  sortBy?: 'newest' | 'popular' | 'trending';
}

// ============================================================================
// WATCH MODULE
// ============================================================================

export interface TrackWatchRequest {
  episodeId: string;
  seconds: number;
  watchedAt: string;
}

export interface TrackWatchResponse {
  success: boolean;
  earned: number; // USDT earned
  totalEarned: number; // Total USDT for this episode
  canClaim: boolean;
  nextClaimAmount: number;
}

export interface UnlockEpisodeRequest {
  episodeId: string;
}

export interface UnlockEpisodeResponse {
  episodeId: string;
  unlocked: boolean;
  unlockedAt: string;
}

export interface WatchHistory {
  id: string;
  episodeId: string;
  seriesId: string;
  title: string;
  coverImageUrl: string;
  secondsWatched: number;
  totalSeconds: number;
  earnedUSDT: number;
  watchedAt: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
}

export interface WatchHistoryQuery {
  page?: number;
  pageSize?: number;
  status?: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  sortBy?: 'recent' | 'earned';
}

// ============================================================================
// CRYPTO MODULE
// ============================================================================

export interface CryptoBalance {
  balance: string; // USDT balance in wei
  balanceUSD: number; // Formatted USD
  pendingClaims: string; // Pending claim amount in wei
  lastUpdated: string;
}

export interface ClaimCryptoRequest {
  amount: string; // Amount in wei
}

export interface ClaimCryptoResponse {
  success: boolean;
  transactionHash: string;
  amount: string;
  amountUSD: number;
  claimedAt: string;
  blockNumber: number;
}

export interface CryptoHistory {
  id: string;
  transactionHash: string;
  amount: string;
  amountUSD: number;
  type: 'CLAIM' | 'EARN';
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
  blockNumber?: number;
}

export interface CryptoHistoryQuery {
  page?: number;
  pageSize?: number;
  type?: 'CLAIM' | 'EARN';
  status?: 'PENDING' | 'COMPLETED' | 'FAILED';
  sortBy?: 'recent' | 'amount';
}

// ============================================================================
// MONETIZATION MODULE
// ============================================================================

export interface CoinPackage {
  id: string;
  name: string;
  amount: number; // Number of coins
  priceUSD: number;
  bonus: number; // Bonus coins
  currency: string;
  isActive: boolean;
}

export interface PurchaseCoinsRequest {
  packageId: string;
  paymentMethod: 'zarinpal' | 'stripe' | 'iyzico';
}

export interface PurchaseCoinsResponse {
  orderId: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  paymentUrl?: string; // For gateway redirects
  coinsAdded: number;
  totalCoins: number;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceUSD: number;
  billingCycle: 'MONTHLY' | 'YEARLY';
  benefits: string[];
  isActive: boolean;
}

export interface SubscriptionStatus {
  id: string;
  planId: string;
  planName: string;
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
}

// ============================================================================
// PROFILE MODULE
// ============================================================================

export interface UserProfile {
  id: string;
  email: string;
  country: string;
  language: string;
  wallet: string;
  coins: number;
  totalEarned: number; // Total USDT earned
  profileImage?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileRequest {
  bio?: string;
  profileImage?: string;
  language?: string;
}

export interface UpdateProfileResponse {
  success: boolean;
  user: UserProfile;
}

export interface UserStats {
  totalWatchTime: number; // in seconds
  episodesWatched: number;
  totalEarned: number; // USDT
  rank: number;
  nextMilestone: string;
  milestoneProgress: number; // percentage
}

// ============================================================================
// REFERRAL MODULE
// ============================================================================

export interface ReferralCode {
  code: string;
  userId: string;
  createdAt: string;
  referralCount: number;
  earnings: number; // USDT earned from referrals
}

export interface ReferralStats {
  code: string;
  referralCount: number;
  referrals: ReferralUser[];
  totalEarnings: number; // USDT
}

export interface ReferralUser {
  userId: string;
  email: string;
  joinedAt: string;
  earnings: number; // USDT earned by this referral
}

export interface ShareReferralRequest {
  platform: 'telegram' | 'whatsapp' | 'email' | 'copy';
  referralCode: string;
}

// ============================================================================
// ADMIN MODULE (Admin App Integration)
// ============================================================================

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  token: string;
  admin: {
    id: string;
    email: string;
    role: string;
  };
}

export interface AdminSeriesCreateRequest {
  title: string;
  description: string;
  genre: string;
  coverImageUrl: string;
  language: string;
  releaseDate: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
}

export interface AdminSeriesUpdateRequest {
  title?: string;
  description?: string;
  genre?: string;
  coverImageUrl?: string;
  language?: string;
  releaseDate?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
}

export interface AdminAnalytics {
  overview: {
    dau: number;
    wau: number;
    totalUsers: number;
    totalEarned: number; // USDT
    totalClaimed: number; // USDT
  };
  watch: {
    date: string;
    watchTime: number;
    episodesCompleted: number;
    users: number;
  }[];
  revenue: {
    source: string;
    amount: number;
    percentage: number;
  }[];
}

// ============================================================================
// ERROR TYPES
// ============================================================================

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
  details?: Record<string, any>;
}

export class ApiException extends Error {
  statusCode: number;
  originalError?: any;

  constructor(message: string, statusCode: number, originalError?: any) {
    super(message);
    this.name = 'ApiException';
    this.statusCode = statusCode;
    this.originalError = originalError;
  }
}
