import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';

import {
  AUTH_SESSION,
  USER_SESSION,
  SESSION_TIME_STAMP,
  SESSION_EXPIRES_IN,
  PROFILE_CACHE,
  PROFILE_CACHE_TIMESTAMP,
  WALLET_CACHE,
  WALLET_CACHE_TIMESTAMP,
} from '@/constants';
import { User } from '@/types';
import { handleError } from '@/services/api-config';
import {
  invalidateProfileCache,
  invalidateWalletCache,
} from '@/services/account-services';

const SESSION_EXPIRY_TIME = 24 * 60 * 60 * 1000;

export type SessionPayload = {
  user?: any;
  accessToken: string;
  expires_in?: number;
};

export async function createAuthSession({
  accessToken,
  user,
  expires_in,
}: SessionPayload) {
  try {
    const timestamp = Date.now().toString();

    await SecureStore.setItemAsync(AUTH_SESSION, accessToken);
    await SecureStore.setItemAsync(USER_SESSION, JSON.stringify(user));
    await SecureStore.setItemAsync(SESSION_TIME_STAMP, timestamp);
    if (expires_in) {
      await SecureStore.setItemAsync(SESSION_EXPIRES_IN, expires_in.toString());
    }
  } catch (error) {
    console.error('Failed to create session:', error);
  }
}

export async function verifySession(): Promise<{
  isAuthenticated: boolean;
  session: SessionPayload | null;
}> {
  const NOT_LOGGED_IN = {
    isAuthenticated: false,
    session: null,
  };

  try {
    const [accessToken, timestamp, userString, expiresInString] =
      await Promise.all([
        SecureStore.getItemAsync(AUTH_SESSION),
        SecureStore.getItemAsync(SESSION_TIME_STAMP),
        SecureStore.getItemAsync(USER_SESSION),
        SecureStore.getItemAsync(SESSION_EXPIRES_IN),
      ]);

    const user = JSON.parse(String(userString)) as User;

    if (!accessToken || !timestamp) return NOT_LOGGED_IN;

    // Check if session is expired using expires_in if available
    const savedTime = parseInt(timestamp, 10);
    let isExpired = false;

    if (expiresInString) {
      const expiresIn = parseInt(expiresInString, 10) * 1000; // Convert seconds to milliseconds
      isExpired = Date.now() - savedTime > expiresIn;
    } else {
      // Fallback to default expiry time
      isExpired = Date.now() - savedTime > SESSION_EXPIRY_TIME;
    }

    if (isExpired) {
      await deleteSession();
      return NOT_LOGGED_IN;
    }

    // const decoded = JWT.decode(accessToken);
    const config = jwtDecode(accessToken);

    return {
      isAuthenticated: true,
      session: {
        ...config,
        user,
        accessToken,
        expires_in: expiresInString ? parseInt(expiresInString, 10) : undefined,
        expiresAt: new Date(Number(savedTime)),
      } as SessionPayload,
    };
  } catch (error) {
    console.error('Failed to retrieve session:', error);
    return NOT_LOGGED_IN;
  }
}

export async function updateAuthSession(fields: any): Promise<void> {
  const { session: oldSession, isAuthenticated } = await verifySession();

  if (isAuthenticated && oldSession) {
    try {
      await createAuthSession({
        ...oldSession,
        ...fields,
      });
    } catch (error) {
      handleError(error, 'SESSION', 'update-session');
      throw new Error('Failed to update session token.');
    }
  }
}

export async function deleteSession() {
  try {
    await SecureStore.deleteItemAsync(AUTH_SESSION);
    await SecureStore.deleteItemAsync(SESSION_TIME_STAMP);
    await SecureStore.deleteItemAsync(USER_SESSION);
    await SecureStore.deleteItemAsync(SESSION_EXPIRES_IN);
    await SecureStore.deleteItemAsync(PROFILE_CACHE);
    await SecureStore.deleteItemAsync(PROFILE_CACHE_TIMESTAMP);
    await SecureStore.deleteItemAsync(WALLET_CACHE);
    await SecureStore.deleteItemAsync(WALLET_CACHE_TIMESTAMP);
    await invalidateProfileCache();
    await invalidateWalletCache();
    return true;
  } catch (error) {
    console.error('Failed to clear session:', error);
    return false;
  }
}
