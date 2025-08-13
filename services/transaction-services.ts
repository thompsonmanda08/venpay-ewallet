import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { APIResponse, Transaction } from '@/types';
import { mockTransactions } from '@/constants/mockData';
import authenticatedApiClient, {
  handleError,
  successResponse,
} from './api-config';
import { notify } from '@/components/ui/toast-container';

// const sendMoney = async (data: {
//   recipient: string;
//   amount: number;
//   description: string;
// }): Promise<Transaction> => {
//   await new Promise((resolve) => setTimeout(resolve, 2000));

//   const newTransaction: Transaction = {
//     id: Date.now().toString(),
//     type: 'send',
//     amount: -data.amount,
//     currency: 'ZMW',
//     description: data.description,
//     recipient: data.recipient,
//     status: 'completed',
//     date: new Date().toISOString(),
//     reference: `TXN${Date.now()}`,
//     category: 'Transfer',
//   };

//   return newTransaction;
// };

export async function fetchTransactions({
  walletId,
  startDate,
  endDate,
  page = 1,
  limit = 20,
  filters = {},
}: {
  walletId: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  filters?: Record<string, any>;
}): Promise<APIResponse> {
  const endpoint = `/client/wallet/${walletId}/history`;

  const params = new URLSearchParams({
    start_date:
      startDate ||
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0], // 30 days ago
    end_date:
      endDate ||
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // default to current date,
    page: page.toString(),
    limit: limit.toString(),
    ...Object.entries(filters).reduce(
      (acc, [key, value]) => {
        if (value !== undefined && value !== null) {
          acc[key] = value.toString();
        }
        return acc;
      },
      {} as Record<string, string>,
    ),
  });

  const url = `${endpoint}?${params.toString()}`;

  try {
    const response = await authenticatedApiClient({ url });

    console.log('TRANSACTION RESPONSE:', response.data);
    console.log('TRANSACTION URL:', url);

    return successResponse(response.data);
  } catch (error: Error | any) {
    return handleError(error, 'GET | FETCH_TRANSACTIONS', url);
  }
}

export const useTransactions = (params: {
  walletId: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  filters?: Record<string, any>;
}) => {
  return useQuery({
    queryKey: ['transactions', params],
    queryFn: () => fetchTransactions(params),
    enabled: !!params.walletId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export async function sendMoney({
  fromWalletId,
  toUserId,
  amount,
  description,
  reference,
}: {
  fromWalletId: string;
  toUserId: string;
  amount: number;
  description?: string;
  reference?: string;
}): Promise<APIResponse> {
  const url = `/client/wallet/transfer`;

  const requestBody = {
    from_wallet_id: fromWalletId,
    to_user_id: toUserId,
    amount: amount,
    ...(description && { description }),
    ...(reference && { reference }),
  };

  try {
    const res = await authenticatedApiClient({
      url,
      method: 'POST',
      data: requestBody,
    });
    const response = res.data;
    return successResponse(response);
  } catch (error: Error | any) {
    return handleError(error, 'POST | SEND_MONEY', url);
  }
}

export const useSendMoney = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sendMoney,
    onSuccess: (data, variables) => {
      // Invalidate transactions queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['transactions'] });

      // You might also want to invalidate wallet balance
      queryClient.invalidateQueries({
        queryKey: ['wallet', variables.fromWalletId],
      });

      console.log('Money sent successfully:', data.data);

      if (!data.success) {
        notify({
          type: 'error',
          title: 'Error',
          message: data.message || 'Failed to send Money, Try again',
        });
      } else {
        notify({
          type: 'success',
          title: 'Success',
          message: 'Money sent successfully',
        });
      }
    },
    onError: (error, variables) => {
      console.error('Failed to send money:', error);
      // You can add toast notification here
      notify({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to send Money, Try again',
      });
    },
  });
};

export async function withdrawMoney({
  walletId,
  amount,
}: {
  walletId: string;
  amount: number;
}): Promise<APIResponse> {
  const url = `/client/wallet/${walletId}/init-withdraw`;

  const requestBody = {
    amount: amount,
  };

  try {
    const res = await authenticatedApiClient({
      url,
      method: 'POST',
      data: requestBody,
    });
    const response = res.data;
    return successResponse(response);
  } catch (error: Error | any) {
    return handleError(error, 'POST | SEND_MONEY', url);
  }
}

export const useWithdrawMoney = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: withdrawMoney,
    onSuccess: (data, variables) => {
      // Invalidate transactions queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['transactions'] });

      // You might also want to invalidate wallet balance
      queryClient.invalidateQueries({
        queryKey: ['wallet', variables.walletId],
      });

      console.log('Money was withdrawn successfully:', data.data);

      if (!data.success) {
        notify({
          type: 'error',
          title: 'Error',
          message: data.message || 'Failed to withdraw Money, Try again',
        });
      } else {
        notify({
          type: 'success',
          title: 'Success',
          message: 'Money withdraw initiated successfully',
        });
      }
    },
    onError: (error, variables) => {
      console.error('Failed to withdraw money:', error);
      // You can add toast notification here
      notify({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to withdraw Money, Try again',
      });
    },
  });
};

export async function depositMoney(formData: {
  amount: number;
  phone: string;
}): Promise<APIResponse> {
  const url = `/client/wallet/topup`;

  const requestBody = {
    ...formData,
  };

  try {
    const res = await authenticatedApiClient({
      url,
      method: 'POST',
      data: requestBody,
    });
    const response = res.data;
    return successResponse(response);
  } catch (error: Error | any) {
    return handleError(error, 'POST | SEND_MONEY', url);
  }
}

export const useDepositMoney = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: depositMoney,
    onSuccess: (data, variables) => {
      // Invalidate transactions queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['transactions'] });

      console.log('Money was deposited successfully:', data.data);

      if (!data.success) {
        notify({
          type: 'error',
          title: 'Error',
          message: data.message || 'Failed to deposit money, Try again',
        });
      }
    },
    onError: (error, variables) => {
      console.error('Failed to withdraw money:', error);
      // You can add toast notification here
      notify({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to deposit money, Try again',
      });
    },
  });
};

export async function payBill(formData: {
  amount: number;
  service_provider: string;
  beneficiary_name: string;
  meter_number: string;
}): Promise<APIResponse> {
  const url = `/client/wallet/bill-payment`;

  const requestBody = {
    ...formData,
  };

  try {
    const res = await authenticatedApiClient({
      url,
      method: 'POST',
      data: requestBody,
    });
    const response = res.data;
    return successResponse(response);
  } catch (error: Error | any) {
    return handleError(error, 'POST | PAY BILLS', url);
  }
}

export const usePayBills = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: payBill,
    onSuccess: (data, variables) => {
      // Invalidate transactions queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['transactions'] });

      console.log('Bills paid successfully:', data.data);

      if (!data.success) {
        notify({
          type: 'error',
          title: 'Error',
          message: data.message || 'Failed to pay, Try again',
        });
      }
    },
    onError: (error, variables) => {
      console.error('Failed to pay bills:', error);
      // You can add toast notification here
      notify({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to pay bills, Try again',
      });
    },
  });
};
