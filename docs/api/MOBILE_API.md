# 📱 Mobile API Methods Reference

> Complete documentation for all **30+ mobile API client methods** and **25+ React hooks**

---

## Overview

The DramaBox mobile app uses a centralized API client (`apiClient.ts`) with 30+ methods covering all backend integration points, plus 25+ React hooks for managing API state and side effects.

---

## API Client Setup

### Configuration

```typescript
// Initialize the API client
const apiClient = createApiClient({
  baseURL: 'https://api.dramabox.com/api/v1',
  timeout: 30000,
  headers: {
    'User-Agent': 'DramaBox-Mobile/1.0'
  }
});

// Set authentication token
apiClient.setToken(accessToken);
```

---

## Authentication Methods

### `auth.register()`

Register a new user account.

```typescript
// Method signature
auth.register(email: string, password: string, country: string, language: string, deviceId: string): Promise<AuthResponse>

// Usage
const response = await apiClient.auth.register(
  'user@example.com',
  'password123',
  'IR',
  'fa',
  'device-id-123'
);

// Returns
{
  user: {
    id: 'user-123',
    email: 'user@example.com',
    wallet: '0x1234...',
    country: 'IR',
    language: 'fa'
  },
  tokens: {
    accessToken: 'eyJhbGc...',
    refreshToken: 'eyJhbGc...',
    expiresIn: 3600
  }
}
```

### `auth.login()`

Authenticate user with email and password.

```typescript
// Method signature
auth.login(email: string, password: string, deviceId: string): Promise<AuthResponse>

// Usage
const response = await apiClient.auth.login(
  'user@example.com',
  'password123',
  'device-id-123'
);

// Returns same as register
```

### `auth.refreshToken()`

Refresh expired access token.

```typescript
// Method signature
auth.refreshToken(refreshToken: string, deviceId: string): Promise<TokenResponse>

// Usage
const newTokens = await apiClient.auth.refreshToken(
  oldRefreshToken,
  'device-id-123'
);

// Returns
{
  accessToken: 'eyJhbGc...',
  refreshToken: 'eyJhbGc...',
  expiresIn: 3600
}
```

### `auth.logout()`

Logout and invalidate tokens.

```typescript
// Method signature
auth.logout(deviceId: string): Promise<void>

// Usage
await apiClient.auth.logout('device-id-123');
```

---

## Content Methods

### `content.getSeries()`

Fetch paginated list of series.

```typescript
// Method signature
content.getSeries(options: GetSeriesOptions): Promise<PaginatedResponse<Series>>

interface GetSeriesOptions {
  page?: number;
  pageSize?: number;
  language?: string;
  genre?: string;
  sortBy?: 'trending' | 'new' | 'popular' | 'rating';
}

// Usage
const result = await apiClient.content.getSeries({
  page: 1,
  pageSize: 10,
  language: 'fa',
  sortBy: 'trending'
});

// Returns
{
  items: [
    {
      id: 'series-123',
      title: 'My Drama',
      genre: 'drama',
      coverImageUrl: 'https://...',
      episodeCount: 16
    }
  ],
  total: 45,
  page: 1,
  pageSize: 10,
  hasMore: true
}
```

### `content.getSeriesDetail()`

Get detailed information about a specific series.

```typescript
// Method signature
content.getSeriesDetail(seriesId: string): Promise<SeriesDetail>

interface SeriesDetail extends Series {
  episodes: Episode[];
  description: string;
  rating: number;
  reviewCount: number;
}

// Usage
const series = await apiClient.content.getSeriesDetail('series-123');

// Returns
{
  id: 'series-123',
  title: 'My Drama',
  description: '...',
  episodes: [
    {
      id: 'ep-1',
      number: 1,
      title: 'Episode 1',
      duration: 3600,
      videoUrl: 'https://...'
    }
  ],
  rating: 4.8,
  reviewCount: 1234
}
```

### `content.getEpisodes()`

Fetch episodes for a series with pagination.

```typescript
// Method signature
content.getEpisodes(seriesId: string, page?: number, pageSize?: number): Promise<PaginatedResponse<Episode>>

// Usage
const episodes = await apiClient.content.getEpisodes(
  'series-123',
  1,
  20
);

// Returns paginated episodes
```

### `content.getEpisodeDetail()`

Get detailed episode information.

```typescript
// Method signature
content.getEpisodeDetail(episodeId: string): Promise<EpisodeDetail>

interface EpisodeDetail extends Episode {
  subtitles: Subtitle[];
  streamingUrl: string;
  quality: string[];
}

// Usage
const episode = await apiClient.content.getEpisodeDetail('ep-1');
```

### `content.search()`

Search for series and episodes.

```typescript
// Method signature
content.search(query: string, page?: number, pageSize?: number): Promise<PaginatedResponse<SearchResult>>

// Usage
const results = await apiClient.content.search('drama', 1, 10);

// Returns
{
  items: [
    {
      id: 'series-123',
      title: 'Drama Series',
      type: 'series',
      coverImageUrl: 'https://...'
    }
  ]
}
```

---

## Watch Methods

### `watch.trackWatch()`

Record watch event for reward calculation.

```typescript
// Method signature
watch.trackWatch(episodeId: string, seconds: number): Promise<WatchTrackingResponse>

interface WatchTrackingResponse {
  earned: number;
  totalEarned: number;
  canClaim: boolean;
  nextClaimAmount: number;
}

// Usage
const tracking = await apiClient.watch.trackWatch('ep-1', 300);

// Returns
{
  earned: 0.5,
  totalEarned: 2.5,
  canClaim: false,
  nextClaimAmount: 5.0
}
```

### `watch.unlockEpisode()`

Unlock premium episode with coins.

```typescript
// Method signature
watch.unlockEpisode(episodeId: string): Promise<UnlockResponse>

interface UnlockResponse {
  episodeId: string;
  unlocked: boolean;
  unlockedAt: string;
}

// Usage
const unlock = await apiClient.watch.unlockEpisode('ep-1');
```

### `watch.getHistory()`

Get user's watch history.

```typescript
// Method signature
watch.getHistory(options?: HistoryOptions): Promise<PaginatedResponse<WatchHistory>>

interface HistoryOptions {
  page?: number;
  pageSize?: number;
  status?: 'WATCHING' | 'COMPLETED' | 'ABANDONED';
}

interface WatchHistory {
  id: string;
  episodeId: string;
  title: string;
  earnedUSDT: number;
  status: string;
  watchedAt: string;
  progress: number;
}

// Usage
const history = await apiClient.watch.getHistory({
  status: 'COMPLETED',
  pageSize: 20
});
```

### `watch.getRecommendations()`

Get personalized episode recommendations.

```typescript
// Method signature
watch.getRecommendations(limit?: number): Promise<Episode[]>

// Usage
const recommendations = await apiClient.watch.getRecommendations(10);

// Returns array of recommended episodes
```

---

## Crypto Methods

### `crypto.getBalance()`

Get current USDT balance.

```typescript
// Method signature
crypto.getBalance(): Promise<BalanceResponse>

interface BalanceResponse {
  balance: string; // in wei
  balanceUSD: number;
  pendingClaims: string;
  lastUpdated: string;
}

// Usage
const balance = await apiClient.crypto.getBalance();

// Returns
{
  balance: '5000000000000000000',
  balanceUSD: 5.0,
  pendingClaims: '1000000000000000000',
  lastUpdated: '2025-11-26T10:00:00Z'
}
```

### `crypto.claimRewards()`

Claim pending USDT rewards.

```typescript
// Method signature
crypto.claimRewards(amount: string): Promise<ClaimResponse>

interface ClaimResponse {
  transactionHash: string;
  amount: string;
  amountUSD: number;
  claimedAt: string;
  blockNumber: number;
}

// Usage
const claim = await apiClient.crypto.claimRewards('5000000000000000000');

// Returns transaction details
```

### `crypto.getTransactionHistory()`

Get transaction history with filtering.

```typescript
// Method signature
crypto.getTransactionHistory(options?: TxHistoryOptions): Promise<PaginatedResponse<Transaction>>

interface TxHistoryOptions {
  page?: number;
  pageSize?: number;
  type?: 'CLAIM' | 'TRANSFER' | 'EARN';
  status?: 'PENDING' | 'COMPLETED' | 'FAILED';
}

// Usage
const history = await apiClient.crypto.getTransactionHistory({
  type: 'CLAIM',
  status: 'COMPLETED'
});
```

---

## Monetization Methods

### `monetization.getCoinPackages()`

Get available coin packages.

```typescript
// Method signature
monetization.getCoinPackages(): Promise<CoinPackage[]>

interface CoinPackage {
  id: string;
  name: string;
  amount: number;
  priceUSD: number;
  bonus: number;
  isActive: boolean;
}

// Usage
const packages = await apiClient.monetization.getCoinPackages();

// Returns array of packages
```

### `monetization.purchaseCoins()`

Purchase coins with payment.

```typescript
// Method signature
monetization.purchaseCoins(packageId: string, paymentMethod: string): Promise<PurchaseResponse>

interface PurchaseResponse {
  orderId: string;
  status: string;
  paymentUrl?: string;
  coinsAdded: number;
  totalCoins: number;
}

// Usage
const purchase = await apiClient.monetization.purchaseCoins(
  'pkg-1',
  'zarinpal'
);

// Returns payment details
```

### `monetization.getSubscriptionPlans()`

Get available subscription plans.

```typescript
// Method signature
monetization.getSubscriptionPlans(): Promise<SubscriptionPlan[]>

interface SubscriptionPlan {
  id: string;
  name: string;
  priceUSD: number;
  billingCycle: 'MONTHLY' | 'YEARLY';
  benefits: string[];
}

// Usage
const plans = await apiClient.monetization.getSubscriptionPlans();
```

### `monetization.subscribe()`

Subscribe to a plan.

```typescript
// Method signature
monetization.subscribe(planId: string): Promise<SubscriptionResponse>

interface SubscriptionResponse {
  id: string;
  planName: string;
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
  startDate: string;
  endDate: string;
}

// Usage
const subscription = await apiClient.monetization.subscribe('plan-1');
```

### `monetization.getSubscriptionStatus()`

Get current subscription status.

```typescript
// Method signature
monetization.getSubscriptionStatus(): Promise<SubscriptionResponse>

// Usage
const status = await apiClient.monetization.getSubscriptionStatus();
```

### `monetization.cancelSubscription()`

Cancel active subscription.

```typescript
// Method signature
monetization.cancelSubscription(): Promise<void>

// Usage
await apiClient.monetization.cancelSubscription();
```

---

## Profile Methods

### `profile.getProfile()`

Get user profile information.

```typescript
// Method signature
profile.getProfile(): Promise<UserProfile>

interface UserProfile {
  id: string;
  email: string;
  wallet: string;
  coins: number;
  totalEarned: number;
  createdAt: string;
}

// Usage
const profile = await apiClient.profile.getProfile();
```

### `profile.updateProfile()`

Update user profile.

```typescript
// Method signature
profile.updateProfile(data: Partial<UserProfile>): Promise<UserProfile>

// Usage
const updated = await apiClient.profile.updateProfile({
  bio: 'I love dramas!'
});
```

### `profile.getStats()`

Get user statistics.

```typescript
// Method signature
profile.getStats(): Promise<UserStats>

interface UserStats {
  totalWatchTime: number; // seconds
  episodesWatched: number;
  totalEarned: number;
  rank: number;
  nextMilestone: string;
}

// Usage
const stats = await apiClient.profile.getStats();
```

---

## Referral Methods

### `referral.getCode()`

Get user's referral code.

```typescript
// Method signature
referral.getCode(): Promise<ReferralCode>

interface ReferralCode {
  code: string;
  createdAt: string;
  referralCount: number;
  earnings: number;
}

// Usage
const code = await apiClient.referral.getCode();
```

### `referral.getStats()`

Get referral statistics.

```typescript
// Method signature
referral.getStats(): Promise<ReferralStats>

interface ReferralStats {
  code: string;
  referralCount: number;
  totalEarnings: number;
  referrals: ReferralUser[];
}

// Usage
const stats = await apiClient.referral.getStats();
```

### `referral.share()`

Share referral code on social platform.

```typescript
// Method signature
referral.share(platform: string, code: string): Promise<void>

// Usage
await apiClient.referral.share('telegram', 'REFER123ABC');
```

---

## Custom Hooks

The SDK provides 25+ React hooks for managing API state and side effects:

### Authentication Hooks

#### `useAuth()`
```typescript
const { user, loading, error, login, register, logout } = useAuth();

// - user: Current user or null
// - loading: Authentication in progress
// - error: Authentication error
// - login(email, password): Login function
// - register(email, password, ...): Register function
// - logout(): Logout function
```

#### `useTokenRefresh()`
```typescript
const { isRefreshing, refreshToken } = useTokenRefresh();
```

### Content Hooks

#### `useSeries()`
```typescript
const { series, loading, error, refetch } = useSeries(options);
// Fetches paginated series with auto-pagination support
```

#### `useSeriesDetail(seriesId)`
```typescript
const { series, loading, error } = useSeriesDetail(seriesId);
// Fetches single series with all episodes
```

#### `useEpisodes(seriesId)`
```typescript
const { episodes, loading, error, hasMore, loadMore } = useEpisodes(seriesId);
// Manages episode pagination and loading
```

#### `useSearch(query)`
```typescript
const { results, loading, error } = useSearch(query);
// Debounced search with auto-update
```

### Watch Hooks

#### `useWatchTracking(episodeId)`
```typescript
const { tracking, isLoading, error, trackWatch } = useWatchTracking(episodeId);
```

#### `useWatchHistory()`
```typescript
const { history, loading, hasMore, loadMore } = useWatchHistory();
```

#### `useRecommendations()`
```typescript
const { recommendations, loading, error, refetch } = useRecommendations();
```

### Crypto Hooks

#### `useBalance()`
```typescript
const { balance, loading, error, refetch } = useBalance();
// Auto-refetches every 30 seconds
```

#### `useClaims()`
```typescript
const { balance, pending, canClaim, claim, loading } = useClaims();
// Simplified claim interface with claim readiness checks
```

#### `useTransactionHistory()`
```typescript
const { transactions, loading, hasMore, loadMore } = useTransactionHistory();
```

### Monetization Hooks

#### `useCoinPackages()`
```typescript
const { packages, loading } = useCoinPackages();
```

#### `usePurchaseCoins()`
```typescript
const { purchase, loading, error } = usePurchaseCoins();
```

#### `useSubscriptionPlans()`
```typescript
const { plans, loading } = useSubscriptionPlans();
```

#### `useSubscription()`
```typescript
const { subscription, loading, subscribe, cancel } = useSubscription();
```

### Profile Hooks

#### `useProfile()`
```typescript
const { profile, loading, error, refetch } = useProfile();
```

#### `useUserStats()`
```typescript
const { stats, loading } = useUserStats();
```

### Referral Hooks

#### `useReferralCode()`
```typescript
const { code, loading } = useReferralCode();
```

#### `useReferralStats()`
```typescript
const { stats, loading } = useReferralStats();
```

---

## Error Handling

All methods include comprehensive error handling:

```typescript
try {
  const result = await apiClient.content.getSeries({ page: 1 });
} catch (error) {
  if (error instanceof ApiError) {
    console.log(error.code); // 'RATE_LIMITED'
    console.log(error.message); // 'Too many requests'
    console.log(error.details); // { retryAfter: 60 }
  }
}
```

### Common Error Codes

| Code | Status | Description |
|------|--------|-------------|
| UNAUTHORIZED | 401 | Token missing or invalid |
| FORBIDDEN | 403 | User lacks permission |
| NOT_FOUND | 404 | Resource not found |
| VALIDATION_ERROR | 400 | Invalid input |
| RATE_LIMITED | 429 | Rate limit exceeded |
| SERVER_ERROR | 500 | Server error |
| NETWORK_ERROR | — | Network connectivity issue |

---

## Request Interceptors

The API client automatically handles:

```typescript
// 1. Token attachment
// Authorization header added automatically

// 2. Request transformation
// Converts snake_case to camelCase

// 3. Response handling
// Auto-parses JSON, handles errors

// 4. Token refresh
// Auto-refreshes expired tokens

// 5. Logging
// Logs all requests in development
```

---

## TypeScript Types

Complete type definitions available:

```typescript
// From @dramabox/api-client
import type {
  AuthResponse,
  Series,
  Episode,
  EpisodeDetail,
  WatchHistory,
  BalanceResponse,
  CoinPackage,
  UserProfile,
  ReferralCode,
  // ... 50+ more types
} from '@dramabox/api-client';
```

---

## Performance Tips

### Caching
```typescript
// Automatically cached for 5 minutes
const series = await apiClient.content.getSeries();

// Force refresh
const fresh = await apiClient.content.getSeries({ cache: false });
```

### Pagination
```typescript
// Efficient pagination
const { items, hasMore, loadMore } = useSeriesPagination();

// Only load next page when needed
if (scrollPosition > 80%) {
  await loadMore();
}
```

### Debouncing
```typescript
// Search automatically debounced (300ms)
const { results } = useSearch(query);
```

---

## See Also

- [Backend API Reference](BACKEND_API.md)
- [Mobile App Architecture](../architecture/ARCHITECTURE.md)
- [Error Handling Guide](../guides/ERROR_CODES.md)
- [React Hooks Best Practices](../guides/REACT_HOOKS.md)
