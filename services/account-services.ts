import { QUERY_KEYS } from '@/constants';
import { APIResponse } from '@/types';
import { useQuery } from '@tanstack/react-query';
import { handleError, successResponse } from './api-config';

const getUserProfile = async (): Promise<APIResponse> => {
  try {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const biller = mockBillers.find((b) => b.id === id);
    if (!biller) throw new Error('Biller not found');
    return successResponse(biller);
  } catch (error) {
    return handleError(error, 'POST', '/profile');
  }
};

export function useUserProfile() {
  return useQuery({
    queryKey: [QUERY_KEYS.PROFILE],
    refetchOnMount: true,
    queryFn: getUserProfile,
    staleTime: Infinity,
  });
}
