/**
 * Custom React Hooks for API Calls
 * Provides easy-to-use hooks for common API operations with loading/error states
 */

import {useState, useCallback, useRef, useEffect} from 'react';
import {apiClient} from './apiClient';
import {formatErrorMessage} from '../../utils/errorHandler';
import type {ApiError} from '../../types/api';

/**
 * Generic hook for API calls with loading and error states
 */
export interface UseQueryState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export interface UseMutationState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/**
 * Hook for GET requests (queries)
 */
export const useQuery = <T,>(
  queryFn: () => Promise<T>,
  deps: any[] = [],
): UseQueryState<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await queryFn();
      if (isMountedRef.current) {
        setData(result);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(formatErrorMessage(err));
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [queryFn]);

  useEffect(() => {
    refetch();

    return () => {
      isMountedRef.current = false;
    };
  }, deps);

  return {data, loading, error, refetch};
};

/**
 * Hook for POST/PUT/DELETE requests (mutations)
 */
export const useMutation = <TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
) => {
  const [data, setData] = useState<TData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  const mutate = useCallback(
    async (variables: TVariables): Promise<TData | null> => {
      setLoading(true);
      setError(null);
      try {
        const result = await mutationFn(variables);
        if (isMountedRef.current) {
          setData(result);
        }
        return result;
      } catch (err) {
        if (isMountedRef.current) {
          setError(formatErrorMessage(err));
        }
        return null;
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    },
    [mutationFn],
  );

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return {data, loading, error, mutate};
};

// ============================================================================
// AUTH HOOKS
// ============================================================================

export const useLogin = () => {
  return useMutation<any, any>((data: any) => apiClient.login(data));
};

export const useRegister = () => {
  return useMutation<any, any>((data: any) => apiClient.register(data));
};

export const useLogout = () => {
  return useMutation<void, void>(() => apiClient.logout() as any);
};

// ============================================================================
// CONTENT HOOKS
// ============================================================================

export const useSeriesList = (query?: any) => {
  return useQuery(
    () => apiClient.getSeriesList(query),
    [JSON.stringify(query)],
  );
};

export const useSeriesDetail = (seriesId: string) => {
  return useQuery(
    () => apiClient.getSeriesDetail(seriesId),
    [seriesId],
  );
};

export const useEpisodes = (seriesId: string, page: number = 1) => {
  return useQuery(
    () => apiClient.getEpisodes(seriesId, page),
    [seriesId, page],
  );
};

export const useEpisodeDetail = (episodeId: string) => {
  return useQuery(
    () => apiClient.getEpisodeDetail(episodeId),
    [episodeId],
  );
};

export const useSearchContent = (query: string) => {
  return useQuery(
    () => (query ? apiClient.searchContent(query) : Promise.resolve({
      success: true,
      data: {items: [], total: 0, page: 1, pageSize: 10, hasMore: false},
    } as any)),
    [query],
  );
};

// ============================================================================
// WATCH HOOKS
// ============================================================================

export const useTrackWatch = () => {
  return useMutation<any, any>((data: any) => apiClient.trackWatch(data));
};

export const useUnlockEpisode = () => {
  return useMutation<any, any>((data: any) => apiClient.unlockEpisode(data));
};

export const useWatchHistory = (query?: any) => {
  return useQuery(
    () => apiClient.getWatchHistory(query),
    [JSON.stringify(query)],
  );
};

export const useRecommendations = (limit: number = 10) => {
  return useQuery(
    () => apiClient.getRecommendations(limit),
    [limit],
  );
};

// ============================================================================
// CRYPTO HOOKS
// ============================================================================

export const useCryptoBalance = () => {
  return useQuery(
    () => apiClient.getCryptoBalance(),
    [],
  );
};

export const useClaimCrypto = () => {
  return useMutation<any, any>((data: any) => apiClient.claimCrypto(data));
};

export const useCryptoHistory = (query?: any) => {
  return useQuery(
    () => apiClient.getCryptoHistory(query),
    [JSON.stringify(query)],
  );
};

// ============================================================================
// MONETIZATION HOOKS
// ============================================================================

export const useCoinPackages = () => {
  return useQuery(
    () => apiClient.getCoinPackages(),
    [],
  );
};

export const usePurchaseCoins = () => {
  return useMutation<any, any>((data: any) => apiClient.purchaseCoins(data));
};

export const useSubscriptionPlans = () => {
  return useQuery(
    () => apiClient.getSubscriptionPlans(),
    [],
  );
};

export const useSubscribe = () => {
  return useMutation<any, string>((planId: string) => apiClient.subscribe(planId));
};

export const useSubscriptionStatus = () => {
  return useQuery(
    () => apiClient.getSubscriptionStatus(),
    [],
  );
};

export const useCancelSubscription = () => {
  return useMutation<any, void>(() => apiClient.cancelSubscription() as any);
};

// ============================================================================
// PROFILE HOOKS
// ============================================================================

export const useProfile = () => {
  return useQuery(
    () => apiClient.getProfile(),
    [],
  );
};

export const useUpdateProfile = () => {
  return useMutation<any, any>((data: any) => apiClient.updateProfile(data));
};

export const useUserStats = () => {
  return useQuery(
    () => apiClient.getUserStats(),
    [],
  );
};

// ============================================================================
// REFERRAL HOOKS
// ============================================================================

export const useReferralCode = () => {
  return useQuery(
    () => apiClient.getReferralCode(),
    [],
  );
};

export const useReferralStats = () => {
  return useQuery(
    () => apiClient.getReferralStats(),
    [],
  );
};

export const useShareReferral = () => {
  return useMutation<any, any>((data: any) => apiClient.shareReferral(data));
};

export const useJoinWithReferral = () => {
  return useMutation<any, any>((data: any) => apiClient.joinWithReferral(data));
};
