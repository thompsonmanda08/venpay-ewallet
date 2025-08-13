import {
  QUERY_KEYS,
  PROFILE_CACHE,
  PROFILE_CACHE_TIMESTAMP,
  WALLET_CACHE,
  WALLET_CACHE_TIMESTAMP,
} from '@/constants';
import { APIResponse } from '@/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';
import authenticatedApiClient, {
  handleError,
  successResponse,
} from './api-config';
import { updateAuthSession } from '@/lib/session';

// Cache duration: 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;

// Cache profile data in secure storage
const cacheProfileData = async (profileData: any) => {
  try {
    await SecureStore.setItemAsync(PROFILE_CACHE, JSON.stringify(profileData));
    await SecureStore.setItemAsync(
      PROFILE_CACHE_TIMESTAMP,
      Date.now().toString(),
    );
  } catch (error) {
    console.error('Failed to cache profile data:', error);
  }
};

// Get cached profile data
const getCachedProfileData = async (): Promise<any | null> => {
  try {
    const [cachedData, timestamp] = await Promise.all([
      SecureStore.getItemAsync(PROFILE_CACHE),
      SecureStore.getItemAsync(PROFILE_CACHE_TIMESTAMP),
    ]);

    if (!cachedData || !timestamp) return null;

    const cacheTime = parseInt(timestamp, 10);
    const now = Date.now();

    // Check if cache is still valid
    if (now - cacheTime > CACHE_DURATION) {
      // Cache expired, clean it up
      await invalidateProfileCache();
      return null;
    }

    return JSON.parse(cachedData);
  } catch (error) {
    console.error('Failed to get cached profile data:', error);
    return null;
  }
};

// Invalidate profile cache
export const invalidateProfileCache = async () => {
  try {
    await SecureStore.deleteItemAsync(PROFILE_CACHE);
    await SecureStore.deleteItemAsync(PROFILE_CACHE_TIMESTAMP);
  } catch (error) {
    console.error('Failed to invalidate profile cache:', error);
  }
};

const getUserProfile = async (): Promise<APIResponse> => {
  try {
    // Try to get cached data first
    const cachedProfile = await getCachedProfileData();
    if (cachedProfile) {
      console.log('Using cached profile data');
      return successResponse(cachedProfile);
    }

    console.log('Fetching fresh profile data');
    const response = await authenticatedApiClient({
      method: 'GET',
      url: '/client/user/profile',
    });

    console.log('PROFILE RESPONSE:', response.data);

    const user = response?.data || null;

    // Cache the fresh data
    if (user) {
      await cacheProfileData(user);
    }

    await updateAuthSession({ user });

    return successResponse(user);
  } catch (error) {
    // If API fails, try to return cached data as fallback
    const cachedProfile = await getCachedProfileData();
    if (cachedProfile) {
      console.log('API failed, using cached profile data as fallback');
      return successResponse(cachedProfile);
    }
    return handleError(error, 'GET', '/profile');
  }
};

export function useUserProfile() {
  return useQuery({
    queryFn: getUserProfile,
    queryKey: [QUERY_KEYS.PROFILE],
    staleTime: CACHE_DURATION, // Use cache duration as stale time
    gcTime: 0, // Don't cache in memory
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });
}

// Hook to invalidate profile cache and refetch
export function useInvalidateProfile() {
  const queryClient = useQueryClient();

  return async () => {
    await invalidateProfileCache();
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PROFILE] });
    queryClient.refetchQueries({ queryKey: [QUERY_KEYS.PROFILE] });
  };
}

// ===== WALLET SERVICES =====

// Wallet cache duration: 2 minutes (more frequent updates for balance)
const WALLET_CACHE_DURATION = 2 * 60 * 1000;

// Cache wallet data in secure storage
const cacheWalletData = async (walletData: any) => {
  try {
    await SecureStore.setItemAsync(WALLET_CACHE, JSON.stringify(walletData));
    await SecureStore.setItemAsync(
      WALLET_CACHE_TIMESTAMP,
      Date.now().toString(),
    );
  } catch (error) {
    console.error('Failed to cache wallet data:', error);
  }
};

// Get cached wallet data
const getCachedWalletData = async (): Promise<any | null> => {
  try {
    const [cachedData, timestamp] = await Promise.all([
      SecureStore.getItemAsync(WALLET_CACHE),
      SecureStore.getItemAsync(WALLET_CACHE_TIMESTAMP),
    ]);

    if (!cachedData || !timestamp) return null;

    const cacheTime = parseInt(timestamp, 10);
    const now = Date.now();

    // Check if cache is still valid
    if (now - cacheTime > WALLET_CACHE_DURATION) {
      // Cache expired, clean it up
      await invalidateWalletCache();
      return null;
    }

    return JSON.parse(cachedData);
  } catch (error) {
    console.error('Failed to get cached wallet data:', error);
    return null;
  }
};

// Invalidate wallet cache
export const invalidateWalletCache = async () => {
  try {
    await SecureStore.deleteItemAsync(WALLET_CACHE);
    await SecureStore.deleteItemAsync(WALLET_CACHE_TIMESTAMP);
  } catch (error) {
    console.error('Failed to invalidate wallet cache:', error);
  }
};

// Get wallet data (always fresh)
const getWalletData = async (userId: string): Promise<APIResponse> => {
  try {
    console.log('Fetching fresh wallet data (always fresh mode)');
    const response = await authenticatedApiClient({
      method: 'GET',
      url: `/client/wallet/${userId}`,
    });

    console.log('WALLET RESPONSE:', response.data);

    const wallet = response?.data || null;

    // Cache the fresh data for offline fallback only
    if (wallet) {
      await cacheWalletData(wallet);
    }

    return successResponse(wallet);
  } catch (error) {
    // If API fails, try to return cached data as fallback
    const cachedWallet = await getCachedWalletData();
    if (cachedWallet) {
      console.log('API failed, using cached wallet data as fallback');
      return successResponse(cachedWallet);
    }
    return handleError(error, 'GET', `/client/wallet/${userId}`);
  }
};

// Hook to get wallet data (always fresh)
export function useWallet(userId?: string) {
  return useQuery({
    queryFn: () => getWalletData(userId!),
    queryKey: [QUERY_KEYS.WALLET, userId],
    enabled: !!userId, // Only run query if userId is provided
    staleTime: 0, // Always considered stale - forces fresh data
    gcTime: 0, // Don't cache in memory
    refetchOnMount: true, // Always refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when app gains focus
    refetchOnReconnect: true, // Refetch when network reconnects
  });
}

// Hook to invalidate wallet cache and refetch
export function useInvalidateWallet() {
  const queryClient = useQueryClient();

  return async (userId?: string) => {
    await invalidateWalletCache();
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WALLET] });
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WALLET, userId] });
    queryClient.refetchQueries({ queryKey: [QUERY_KEYS.WALLET, userId] });
  };
}

// ===== USER LOOKUP SERVICES =====

// User lookup by phone number
const lookupUserByPhone = async (phone: string): Promise<APIResponse> => {
  try {
    console.log('Looking up user by phone:', phone);
    const response = await authenticatedApiClient({
      method: 'GET',
      url: `/client/user/lookup?phone=${encodeURIComponent(phone)}`,
    });

    console.log('USER LOOKUP RESPONSE:', response.data);

    const user = response?.data || null;
    return successResponse(user);
  } catch (error) {
    return handleError(error, 'GET', `/client/user/lookup?phone=${phone}`);
  }
};

// Hook to lookup user by phone (no caching for fresh lookups)
export function useUserLookup(phone?: string) {
  return useQuery({
    queryFn: () => lookupUserByPhone(phone!),
    queryKey: [QUERY_KEYS.USER_LOOKUP, phone],
    enabled: false, // Manual trigger only
    staleTime: 0, // Always fresh
    gcTime: 5 * 60 * 1000, // Keep in memory for 5 minutes in case of retries
    retry: 1, // Only retry once for lookups
  });
}

// Manual lookup function for use in forms
export const lookupUser = async (phone: string): Promise<APIResponse> => {
  return lookupUserByPhone(phone);
};
