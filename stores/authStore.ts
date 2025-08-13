import { create } from 'zustand';

import { createAuthSession, deleteSession, verifySession } from '@/lib/session';
import { APIResponse, LoginData, RegistrationData, User } from '@/types';
import { router } from 'expo-router';
import { apiClient, handleError, successResponse } from '@/services/api-config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { notify } from '@/components/ui/toast-container';
import { capitalize } from '@/lib/utils';

type AuthState = {
  isLoading: boolean;
  user: User | null;
  isAuthenticated: boolean;
  isOnboardingComplete: boolean;

  // SETTERS
  setUser: (user: User) => void;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
  setOnboardingComplete: (isOnboardingComplete: boolean) => void;

  //ACTIONS
  register: (formData: RegistrationData) => Promise<APIResponse>;
  login: (formData: LoginData) => Promise<APIResponse>;
  updateUser: (formData: Partial<User>) => Promise<APIResponse>;

  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,
  isOnboardingComplete: false,

  // SETTERS
  setUser: (user: User) => set({ user }),
  setIsAuthenticated: (isAuthenticated: boolean) => set({ isAuthenticated }),
  setOnboardingComplete: (isOnboardingComplete: boolean) =>
    set({ isOnboardingComplete }),

  // METHODS
  register: async (formData: RegistrationData) => {
    console.log('Registering User', formData);
    set({ isLoading: true });
    try {
      const url = '/client/user/registration';

      const response = await apiClient.post(url, formData);

      notify({
        title: 'Registration Successful',
        message: 'Welcome! You can now logged in.',
        duration: 2000,
        type: 'success',
      });
      return successResponse(response.data);
    } catch (error: Error | any) {
      set({ isAuthenticated: false });

      const err = handleError(error, 'POST', '/register');

      notify({
        title: 'Registration Error',
        message: `${err.message}`,
        duration: 2000,
        type: 'error',
      });
      return err;
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (formData: LoginData) => {
    set({ isLoading: true });
    try {
      const url = '/client/user/authentication';
      console.log('Logging User', formData);

      const response = await apiClient.post(url, formData);
      const accessToken = response?.data?.token;
      const expires_in = response?.data?.expires_in;

      await createAuthSession({ accessToken, user: null, expires_in });

      notify({
        title: 'Login Successful',
        message: 'Welcome back! You are now logged in.',
        duration: 2000,
        type: 'success',
      });

      set({ isAuthenticated: true });

      return successResponse(response.data);
    } catch (error) {
      set({ isAuthenticated: false });

      const err = handleError(error, 'POST', '/login');
      notify({
        title: 'Login Error',
        message: capitalize(err.message),
        duration: 6000,
        type: 'error',
      });
      return err;
    } finally {
      set({ isLoading: false });
    }
  },

  updateUser: async (formData: Partial<User>) => {
    try {
      console.log('Updated User', formData);
      return successResponse({});
    } catch (error) {
      return handleError(error, 'PATCH', '/user');
    }
  },

  logout: async () => {
    await deleteSession();
    set({ user: null, isAuthenticated: false });
    router.replace('/(auth)/login');
  },
}));

export async function InitializeUserSession() {
  const { session, isAuthenticated } = await verifySession();
  console.log('Initializing User Session...');
  try {
    const isOnboardingComplete = await AsyncStorage.getItem(
      'isOnboardingComplete',
    );

    console.log('isOnboardingComplete:', isOnboardingComplete);

    if (isOnboardingComplete === 'true') {
      useAuthStore.getState().setOnboardingComplete(true);
    }

    if (isAuthenticated) {
      let user = session?.user || null;

      useAuthStore.setState({
        user: (user?.data as User) || null,
        isAuthenticated,
      });
    } else {
      useAuthStore.setState({
        user: null,
        isAuthenticated: false,
      });
    }
  } catch (e) {
    console.error('Error Initializing User Data:', e);
  } finally {
    console.log('Is Authenticated', isAuthenticated);

    console.log(
      isAuthenticated
        ? { 'USER AUTHENTICATED': session?.user }
        : 'NO AUTH SESSION',
    );
  }
}
