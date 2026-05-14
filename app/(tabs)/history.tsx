import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { TransactionItem } from '@/components/TransactionItem';
import { useTheme } from '@/components/providers/theme-provider';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Eyebrow } from '@/components/ui/typography';
import { useUserProfile, useWallet } from '@/services/account-services';
import { useTransactions } from '@/services/transaction-services';
import { useWalletStore } from '@/stores/walletStore';
import { cn } from '@/lib/utils';
import { Transaction, User } from '@/types';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'transfer_out', label: 'Sent' },
  { key: 'transfer_in', label: 'Received' },
  { key: 'payment', label: 'Bills' },
  { key: 'deposit', label: 'Deposits' },
  { key: 'withdrawal', label: 'Withdrawals' },
];

export default function HistoryScreen() {
  const { palette } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { setSelectedTransaction } = useWalletStore();
  const { data: userProfile } = useUserProfile();
  const user = userProfile?.data as User;
  const { data: walletData } = useWallet(user?.user_id?.toString());

  const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  const {
    refetch,
    data: transactionsRes,
    isLoading,
  } = useTransactions({
    walletId: walletData?.data?.wallet_id?.toString() || '',
    startDate,
    page,
    limit: 12,
  });

  const transactionsResponse = transactionsRes?.data?.data;
  const transactions =
    (transactionsResponse?.transactions as Transaction[]) || [];

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const desc = (t.description || '').toLowerCase();
      const matchesSearch = desc.includes(searchQuery.toLowerCase());
      const matchesFilter =
        selectedFilter === 'all' || t.transaction_type === selectedFilter;
      return matchesSearch && matchesFilter;
    });
  }, [transactions, searchQuery, selectedFilter]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <SafeAreaView
      className="flex-1 bg-background dark:bg-dark-background"
      edges={['top']}
    >
      <View className="px-6 pt-2 pb-2">
        <View className="flex-row items-end justify-between">
          <View>
            <Eyebrow>Statement</Eyebrow>
            <Text
              style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
              className="mt-1 text-3xl text-foreground dark:text-dark-foreground"
            >
              Activity.
            </Text>
          </View>
          <Pressable className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated">
            <Download size={18} color={palette.foreground} />
          </Pressable>
        </View>
      </View>

      <View className="px-6 mt-4">
        <Input
          leftIcon={<Search size={18} color={palette.mutedForeground} />}
          placeholder="Search descriptions, references…"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View className="mb-2">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
        >
          {FILTERS.map((filter) => {
            const active = selectedFilter === filter.key;
            return (
              <Pressable
                key={filter.key}
                onPress={() => setSelectedFilter(filter.key)}
                className={cn(
                  'rounded-full border px-4 py-2',
                  active
                    ? 'border-foreground bg-foreground dark:border-dark-foreground dark:bg-dark-foreground'
                    : 'border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated',
                )}
              >
                <Text
                  style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                  className={cn(
                    'text-xs',
                    active
                      ? 'text-background dark:text-dark-background'
                      : 'text-foreground/80 dark:text-dark-foreground/80',
                  )}
                >
                  {filter.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredTransactions}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={palette.mutedForeground}
          />
        }
        keyExtractor={(t, i) => t.reference_id || `${i}`}
        renderItem={({ item, index }) => (
          <TransactionItem
            transaction={item}
            showSeparator={index !== filteredTransactions.length - 1}
            onPress={() => {
              setSelectedTransaction(item);
              router.push({
                pathname: '/transaction/[id]',
                params: { id: item.reference_id },
              });
            }}
          />
        )}
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 16,
          paddingBottom: 140,
        }}
        ListFooterComponent={
          transactions.length > 0 ? (
            <View className="my-6 flex-row items-center justify-center gap-3">
              <Pressable
                onPress={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className={cn(
                  'h-10 w-10 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated',
                  page === 1 ? 'opacity-40' : '',
                )}
              >
                <ChevronLeft size={16} color={palette.foreground} />
              </Pressable>
              <Text
                style={{ fontFamily: 'JetBrainsMono_500Medium' }}
                className="text-xs uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
              >
                {page} / {transactionsResponse?.totalPages || 1}
              </Text>
              <Pressable
                onPress={() => setPage(page + 1)}
                disabled={page === (transactionsResponse?.totalPages || 1)}
                className={cn(
                  'h-10 w-10 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated',
                  page === (transactionsResponse?.totalPages || 1)
                    ? 'opacity-40'
                    : '',
                )}
              >
                <ChevronRight size={16} color={palette.foreground} />
              </Pressable>
            </View>
          ) : null
        }
        ListEmptyComponent={
          isLoading ? (
            <Spinner
              size={32}
              tone="muted"
              loadingText="Loading activity"
              classNames={{ base: 'py-16' }}
            />
          ) : (
            <EmptyState
              title="Nothing here yet"
              message="Adjust your filters or search, or check back after your first transaction settles."
            />
          )
        }
      />
    </SafeAreaView>
  );
}
