# 🎬 Mobile API Client Documentation

**Complete TypeScript API client for DramaBox mobile app with full type safety, retry logic, and error handling.**

---

## Table of Contents

1. [Overview](#overview)
2. [Installation & Setup](#installation--setup)
3. [API Client Usage](#api-client-usage)
4. [React Hooks](#react-hooks)
5. [Error Handling](#error-handling)
6. [Retry Logic](#retry-logic)
7. [Examples](#examples)
8. [API Reference](#api-reference)

---

## Overview

The Mobile API Client provides:

✅ **Full TypeScript support** — All endpoints fully typed  
✅ **30+ API methods** — Auth, content, watch, crypto, monetization, profile, referral  
✅ **Automatic retry logic** — Exponential backoff for failed requests  
✅ **Token management** — Automatic JWT refresh with queued requests  
✅ **Error handling** — User-friendly error messages  
✅ **React hooks** — Easy integration with React Native components  

---

## Installation & Setup

### 1. API Types (Pre-installed)

```typescript
import type {
  RegisterRequest,
  LoginRequest,
  Series,
  Episode,
  CryptoBalance,
  UserProfile,
  // ... all 50+ types
} from '@/types/api';
```

### 2. API Client Initialization

The client auto-initializes on app start:

```typescript
import { apiClient } from '@/services/api/apiClient';

// Client is ready to use immediately
await apiClient.login({email: 'user@example.com', password: '...'});
```

### 3. Configuration

Edit `src/services/api/apiClient.ts` to customize:

```typescript
const API_BASE_URL = __DEV__
  ? 'http://localhost:4000/api/v1'  // Local development
  : 'https://api.dramabox.com/api/v1'; // Production
```

---

## API Client Usage

### Direct API Calls

Use the `apiClient` singleton for direct API calls:

```typescript
import { apiClient } from '@/services/api/apiClient';

// Auth
const loginResponse = await apiClient.login({
  email: 'user@example.com',
  password: 'password123',
  deviceId: '...', // Auto-set
});

// Content
const series = await apiClient.getSeriesList({
  page: 1,
  language: 'en',
  sortBy: 'trending',
});

// Watch
const trackResponse = await apiClient.trackWatch({
  episodeId: '123',
  seconds: 300,
  watchedAt: new Date().toISOString(),
});

// Crypto
const balance = await apiClient.getCryptoBalance();
const claim = await apiClient.claimCrypto({
  amount: '1000000000000000000', // 1 USDT in wei
});

// Profile
const profile = await apiClient.getProfile();
await apiClient.updateProfile({
  bio: 'I love dramas!',
  language: 'fa',
});
```

### Error Handling with Direct Calls

```typescript
import { formatErrorMessage } from '@/utils/errorHandler';

try {
  const result = await apiClient.login({...});
} catch (error) {
  const message = formatErrorMessage(error);
  alert(message); // User-friendly error message
}
```

---

## React Hooks

### Query Hooks (GET requests)

Use `useQuery` hooks to fetch data with automatic loading/error handling:

```typescript
import { 
  useSeriesList, 
  useProfile, 
  useCryptoBalance,
  useWatchHistory 
} from '@/services/api/useApi';

function SeriesScreen() {
  // Automatically fetches data on mount and refetches on query change
  const { data: series, loading, error, refetch } = useSeriesList({
    page: 1,
    language: 'en',
    sortBy: 'trending',
  });

  if (loading) return <ActivityIndicator />;
  if (error) return <Text>{error}</Text>;

  return (
    <FlatList
      data={series?.data.items}
      renderItem={({item}) => <SeriesCard series={item} />}
      keyExtractor={item => item.id}
      onEndReached={() => refetch()} // Pagination
    />
  );
}

// Profile hook
function ProfileScreen() {
  const { data: profile, loading } = useProfile();
  
  return <Text>{profile?.email}</Text>;
}

// Crypto balance hook
function WalletScreen() {
  const { data: balance, loading, refetch } = useCryptoBalance();
  
  return (
    <>
      <Text>{balance?.balanceUSD} USDT</Text>
      <Button title="Refresh" onPress={refetch} />
    </>
  );
}
```

### Mutation Hooks (POST/PUT/DELETE requests)

Use `useMutation` hooks for actions that modify data:

```typescript
import { 
  useLogin, 
  useTrackWatch, 
  useClaimCrypto,
  useUpdateProfile 
} from '@/services/api/useApi';

function LoginScreen() {
  const { mutate: login, loading, error } = useLogin();

  const handleLogin = async (email: string, password: string) => {
    const result = await login({
      email,
      password,
      country: 'IR',
      language: 'fa',
      deviceId: '...', // Auto-set
    });
    
    if (result) {
      // Save tokens and navigate
      await AsyncStorage.setItem('accessToken', result.tokens.accessToken);
      navigation.navigate('Home');
    }
  };

  return (
    <View>
      <TextInput placeholder="Email" onChangeText={...} />
      <TextInput placeholder="Password" secureTextEntry onChangeText={...} />
      <Button 
        title={loading ? 'Logging in...' : 'Login'}
        onPress={handleLogin}
        disabled={loading}
      />
      {error && <Text style={{color: 'red'}}>{error}</Text>}
    </View>
  );
}

function WatchScreen({ episodeId }) {
  const { mutate: trackWatch, loading } = useTrackWatch();

  // Track watch progress
  const handleWatchProgress = async (seconds: number) => {
    const result = await trackWatch({
      episodeId,
      seconds,
      watchedAt: new Date().toISOString(),
    });
    
    if (result?.canClaim) {
      // Show notification: "You can now claim rewards!"
    }
  };

  return <VideoPlayer onProgress={handleWatchProgress} />;
}

function ClaimRewardsScreen() {
  const { mutate: claimCrypto, loading, error } = useClaimCrypto();
  const { data: balance, refetch } = useCryptoBalance();

  const handleClaim = async () => {
    const result = await claimCrypto({
      amount: balance?.balance || '0',
    });
    
    if (result) {
      alert(`Successfully claimed ${result.amountUSD} USDT!`);
      refetch(); // Refresh balance
    }
  };

  return (
    <Button 
      title={loading ? 'Claiming...' : 'Claim Rewards'}
      onPress={handleClaim}
      disabled={loading || !balance}
    />
  );
}

function UpdateProfileScreen() {
  const { mutate: updateProfile, loading } = useUpdateProfile();

  const handleUpdate = async (bio: string) => {
    const result = await updateProfile({
      bio,
      language: 'en',
    });
    
    if (result) {
      alert('Profile updated!');
    }
  };

  return (
    <View>
      <TextInput placeholder="Bio" onChangeText={handleUpdate} />
    </View>
  );
}
```

---

## Error Handling

### Automatic Error Handling

The client automatically handles:

| Error | Handling |
|-------|----------|
| **Network errors** | Auto-retry with exponential backoff |
| **401 Unauthorized** | Auto-refresh token, retry request |
| **429 Rate limit** | Wait and retry |
| **5xx Server errors** | Auto-retry |
| **4xx Client errors** | Fail immediately (no retry) |

### Custom Error Handling

```typescript
import { 
  formatErrorMessage,
  isAuthError,
  isAuthorizationError,
  parseApiError 
} from '@/utils/errorHandler';

try {
  await apiClient.someEndpoint();
} catch (error) {
  // User-friendly message for UI
  const message = formatErrorMessage(error);

  // Check error type
  if (isAuthError(error)) {
    // Handle auth failure (navigate to login)
    navigation.navigate('Login');
  } else if (isAuthorizationError(error)) {
    // Handle permission denied
    alert('You do not have permission for this action');
  } else {
    // Show general error
    alert(message);
  }

  // Get detailed error info for logging
  const apiError = parseApiError(error);
  console.error(`Error [${apiError.statusCode}]: ${apiError.message}`);
}
```

---

## Retry Logic

### How Retry Works

The client automatically retries failed requests with exponential backoff:

```
Attempt 1: Wait 1s (1000ms × 2^0)
Attempt 2: Wait 2s (1000ms × 2^1)
Attempt 3: Wait 4s (1000ms × 2^2)
Max wait: 10s
```

### Configuration

```typescript
import { DEFAULT_RETRY_CONFIG } from '@/utils/errorHandler';

// Default config (automatically used)
{
  maxRetries: 3,           // Retry up to 3 times
  initialDelayMs: 1000,    // Start with 1 second
  maxDelayMs: 10000,       // Cap at 10 seconds
  backoffMultiplier: 2,    // Double delay each time
  jitterFactor: 0.1,       // Add randomness to prevent thundering herd
}
```

### Custom Retry Behavior

```typescript
import { retryWithBackoff, DEFAULT_RETRY_CONFIG } from '@/utils/errorHandler';

// Custom retry with callback
const result = await retryWithBackoff(
  () => apiClient.someMethod(),
  {
    maxRetries: 5,
    initialDelayMs: 500,
    maxDelayMs: 20000,
  },
  (attemptNumber, error) => {
    console.log(`Retry attempt ${attemptNumber}: ${error.message}`);
  }
);
```

---

## Examples

### Complete Login Flow

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLogin } from '@/services/api/useApi';

function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { mutate: login, loading, error } = useLogin();

  const handleLogin = async () => {
    const result = await login({
      email,
      password,
      country: 'IR',
      language: 'fa',
      deviceId: '...', // Auto-set by apiClient
    });

    if (result) {
      // Save tokens
      await AsyncStorage.setItem('accessToken', result.tokens.accessToken);
      await AsyncStorage.setItem('refreshToken', result.tokens.refreshToken);
      await AsyncStorage.setItem('user', JSON.stringify(result.user));

      // Navigate to home
      navigation.replace('Home');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        editable={!loading}
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!loading}
      />
      <Button
        title={loading ? 'Logging in...' : 'Login'}
        onPress={handleLogin}
        disabled={loading || !email || !password}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}
```

### Complete Watch & Claim Flow

```typescript
import { useTrackWatch, useCryptoBalance, useClaimCrypto } from '@/services/api/useApi';
import Video from 'react-native-video';

function WatchScreen({ route }) {
  const { episodeId } = route.params;
  const [currentTime, setCurrentTime] = useState(0);
  const { mutate: trackWatch } = useTrackWatch();
  const { data: balance, refetch: refetchBalance } = useCryptoBalance();
  const { mutate: claimCrypto, loading: claiming } = useClaimCrypto();

  const handleProgress = async (data) => {
    setCurrentTime(data.currentTime);

    // Track every 30 seconds
    if (Math.floor(data.currentTime) % 30 === 0) {
      const result = await trackWatch({
        episodeId,
        seconds: Math.floor(data.currentTime),
        watchedAt: new Date().toISOString(),
      });

      if (result?.canClaim) {
        // Show notification
        showNotification(`You earned ${result.earned} USDT! You can now claim.`);
      }
    }
  };

  const handleClaim = async () => {
    if (!balance?.balance) return;

    const result = await claimCrypto({
      amount: balance.balance,
    });

    if (result) {
      showNotification(`Claimed ${result.amountUSD} USDT! 🎉`);
      refetchBalance(); // Refresh balance
    }
  };

  return (
    <View style={styles.container}>
      <Video
        source={{uri: episodeUrl}}
        onProgress={handleProgress}
        style={styles.video}
      />
      <View style={styles.earnedSection}>
        <Text>Balance: {balance?.balanceUSD} USDT</Text>
        <Button
          title={claiming ? 'Claiming...' : 'Claim Rewards'}
          onPress={handleClaim}
          disabled={claiming || !balance?.balance}
        />
      </View>
    </View>
  );
}
```

### Complete Series List with Pagination

```typescript
import { useSeriesList } from '@/services/api/useApi';
import { FlatList } from 'react-native';

function SeriesListScreen() {
  const [page, setPage] = useState(1);
  const [allSeries, setAllSeries] = useState([]);
  
  const { data, loading, error, refetch } = useSeriesList({
    page,
    pageSize: 10,
    language: 'en',
    sortBy: 'trending',
  });

  useEffect(() => {
    if (data?.data?.items) {
      if (page === 1) {
        setAllSeries(data.data.items);
      } else {
        setAllSeries([...allSeries, ...data.data.items]);
      }
    }
  }, [data]);

  const handleLoadMore = () => {
    if (!loading && data?.data?.hasMore) {
      setPage(page + 1);
    }
  };

  return (
    <FlatList
      data={allSeries}
      renderItem={({item}) => <SeriesCard series={item} />}
      keyExtractor={item => item.id}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      ListFooterComponent={loading ? <ActivityIndicator /> : null}
    />
  );
}
```

---

## API Reference

### Complete Method List (30+ endpoints)

**Auth (4 methods)**
- `login(data)` — Login user
- `register(data)` — Register new user
- `logout()` — Logout user
- `refreshToken(refreshToken)` — Refresh access token

**Content (5 methods)**
- `getSeriesList(query)` — Get paginated series list
- `getSeriesDetail(seriesId)` — Get series with episodes
- `getEpisodes(seriesId, page)` — Get paginated episodes
- `getEpisodeDetail(episodeId)` — Get episode details
- `searchContent(query, page)` — Search series/episodes

**Watch (4 methods)**
- `trackWatch(data)` — Track watch progress
- `unlockEpisode(data)` — Unlock premium episode
- `getWatchHistory(query)` — Get user's watch history
- `getRecommendations(limit)` — Get recommendations

**Crypto (3 methods)**
- `getCryptoBalance()` — Get USDT balance
- `claimCrypto(data)` — Claim earned USDT
- `getCryptoHistory(query)` — Get claim history

**Monetization (6 methods)**
- `getCoinPackages()` — Get coin packages
- `purchaseCoins(data)` — Purchase coins
- `getSubscriptionPlans()` — Get plans
- `subscribe(planId)` — Subscribe to plan
- `getSubscriptionStatus()` — Get current subscription
- `cancelSubscription()` — Cancel subscription

**Profile (3 methods)**
- `getProfile()` — Get user profile
- `updateProfile(data)` — Update profile
- `getUserStats()` — Get user statistics

**Referral (4 methods)**
- `getReferralCode()` — Get referral code
- `getReferralStats()` — Get referral stats
- `shareReferral(data)` — Share referral
- `joinWithReferral(data)` — Join with code

---

## Token Management

### Automatic Token Refresh

Tokens are automatically refreshed when expired:

```typescript
// Token refresh happens transparently in the background
// If a request gets 401, the client:
// 1. Extracts refresh token from AsyncStorage
// 2. Calls /auth/refresh-token endpoint
// 3. Updates access token in AsyncStorage
// 4. Retries the original request with new token
// 5. If refresh fails, clears tokens and user data
```

### Manual Token Management

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Save tokens after login
const loginResult = await apiClient.login({...});
await AsyncStorage.setItem('accessToken', loginResult.tokens.accessToken);
await AsyncStorage.setItem('refreshToken', loginResult.tokens.refreshToken);

// Clear tokens on logout
await AsyncStorage.removeItem('accessToken');
await AsyncStorage.removeItem('refreshToken');
```

---

## Next Steps

✅ **Phase 2b Complete:** Mobile API Client with 30+ methods  
🔄 **Phase 2c Next:** Expand CI/CD automation

Ready to test the mobile app integration?

```bash
cd /Users/elnaz/DARAMA-BOX/mobile
npm install
npm run ios   # or npm run android
```
