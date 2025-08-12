import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WalletBalance, Transaction } from '@/types';

interface WalletStore {
  isBalanceVisible: boolean;
  selectedTransaction: Transaction | null;
  isLoading: boolean;

  toggleBalanceVisibility: () => void;
  setSelectedTransaction: (T: Transaction | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useWalletStore = create<WalletStore>()(
  persist(
    (set, get) => ({
      isBalanceVisible: true,
      selectedTransaction: null,
      isLoading: false,

      toggleBalanceVisibility: () => {
        set((state) => ({ isBalanceVisible: !state.isBalanceVisible }));
      },

      setSelectedTransaction: (transaction) => {
        set({ selectedTransaction: transaction });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },
    }),
    {
      name: 'wallet-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isBalanceVisible: state.isBalanceVisible,
      }),
    },
  ),
);
