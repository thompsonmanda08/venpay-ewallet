import { APIResponse } from '@/types';
import { createAuthSession } from '@/lib/session';

import { apiClient, handleError, successResponse } from './api-config';

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

export async function loginUser(payload: LoginPayload): Promise<APIResponse> {
  try {
    const { data } = await apiClient.post('/auth/login', payload);

    if (data?.accessToken) {
      await createAuthSession({
        accessToken: data.accessToken,
        user: data.user,
        expires_in: data.expires_in,
      });
    }

    return successResponse(data, 'Logged in successfully');
  } catch (error) {
    return handleError(error, 'POST', '/auth/login');
  }
}

export async function registerNewUser(
  payload: RegisterPayload,
): Promise<APIResponse> {
  try {
    const { data } = await apiClient.post('/auth/register', payload);

    if (data?.accessToken) {
      await createAuthSession({
        accessToken: data.accessToken,
        user: data.user,
        expires_in: data.expires_in,
      });
    }

    return successResponse(data, 'Account created successfully');
  } catch (error) {
    return handleError(error, 'POST', '/auth/register');
  }
}
