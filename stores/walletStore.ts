import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WalletBalance, Transaction } from '@/types';

interface WalletStore {
  balance: WalletBalance;
  isBalanceVisible: boolean;
  recentTransactions: Transaction[];
  isLoading: boolean;

  toggleBalanceVisibility: () => void;
  setBalance: (balance: WalletBalance) => void;
  setRecentTransactions: (transactions: Transaction[]) => void;
  setLoading: (loading: boolean) => void;
  refreshBalance: () => Promise<void>;
}

export const useWalletStore = create<WalletStore>()(
  persist(
    (set, get) => ({
      balance: {
        available: 2500.75,
        pending: 150.0,
        currency: 'ZMW',
        lastUpdated: new Date().toISOString(),
      },
      isBalanceVisible: true,
      recentTransactions: [],
      isLoading: false,

      toggleBalanceVisibility: () => {
        set((state) => ({ isBalanceVisible: !state.isBalanceVisible }));
      },

      setBalance: (balance: WalletBalance) => {
        set({ balance });
      },

      setRecentTransactions: (transactions: Transaction[]) => {
        set({ recentTransactions: transactions });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      refreshBalance: async () => {
        set({ isLoading: true });
        try {
          // Simulate API call
          await new Promise((resolve) => setTimeout(resolve, 1000));

          const newBalance: WalletBalance = {
            available: Math.random() * 5000 + 1000,
            pending: Math.random() * 500,
            currency: 'ZMW',
            lastUpdated: new Date().toISOString(),
          };

          set({ balance: newBalance, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
    }),
    {
      name: 'wallet-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        balance: state.balance,
        isBalanceVisible: state.isBalanceVisible,
      }),
    },
  ),
);
