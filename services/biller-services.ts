import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Biller } from '@/types';
import { mockBillers } from '@/constants/mockData';

const fetchBillers = async (): Promise<Biller[]> => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return mockBillers;
};

const fetchBillerById = async (id: string): Promise<Biller> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const biller = mockBillers.find((b) => b.id === id);
  if (!biller) throw new Error('Biller not found');
  return biller;
};

export const useBillers = () => {
  return useQuery({
    queryKey: ['billers'],
    queryFn: fetchBillers,
  });
};

export const useBiller = (id: string) => {
  return useQuery({
    queryKey: ['biller', id],
    queryFn: () => fetchBillerById(id),
    enabled: !!id,
  });
};

interface PayBillRequest {
  billerId: string;
  accountNumber: string;
  amount: number;
  customerName?: string;
}

// PAY A BILL
const payBill = async (data: PayBillRequest): Promise<void> => {
  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Simulate random failure for demo
  if (Math.random() < 0.1) {
    throw new Error('Payment failed');
  }
};

export const usePayBill = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: payBill,
    onSuccess: () => {
      // Invalidate and refetch transactions
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

