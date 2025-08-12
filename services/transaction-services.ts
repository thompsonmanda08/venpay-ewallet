import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Transaction } from '@/types';
import { mockTransactions } from '@/constants/mockData';

// Mock API functions
const fetchTransactions = async (): Promise<Transaction[]> => {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return mockTransactions;
};

const fetchTransactionById = async (id: string): Promise<Transaction> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const transaction = mockTransactions.find((t) => t.id === id);
  if (!transaction) throw new Error('Transaction not found');
  return transaction;
};

const sendMoney = async (data: {
  recipient: string;
  amount: number;
  description: string;
}): Promise<Transaction> => {
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const newTransaction: Transaction = {
    id: Date.now().toString(),
    type: 'send',
    amount: -data.amount,
    currency: 'ZMW',
    description: data.description,
    recipient: data.recipient,
    status: 'completed',
    date: new Date().toISOString(),
    reference: `TXN${Date.now()}`,
    category: 'Transfer',
  };

  return newTransaction;
};

// React Query hooks
export const useTransactions = () => {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: fetchTransactions,
  });
};

export const useTransaction = (id: string) => {
  return useQuery({
    queryKey: ['transaction', id],
    queryFn: () => fetchTransactionById(id),
    enabled: !!id,
  });
};

export const useSendMoney = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sendMoney,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};
