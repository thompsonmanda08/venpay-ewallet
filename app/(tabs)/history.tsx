import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Search,
  Download,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';
import { colors, primary } from '@/constants/colors';
import { Card } from '@/components/ui/card';
import { TransactionItem } from '@/components/TransactionItem';
import { Spinner } from '@/components/ui/spinner';
import { useTransactions } from '@/services/transaction-services';
import { EmptyState } from '@/components/EmptyState';
import { RefreshControl } from 'react-native-gesture-handler';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
// import { QUERY_KEYS } from '@/constants';
import { Input } from '@/components/ui/input';
import { Transaction, User } from '@/types';
import { useUserProfile, useWallet } from '@/services/account-services';
import { Button } from '@/components/ui/button';
import { useWalletStore } from '@/stores/walletStore';

export default function HistoryScreen() {
  // const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const { setSelectedTransaction } = useWalletStore();

  const { data: userProfile } = useUserProfile();
  const user = userProfile?.data as User;

  const { data: walletData } = useWallet(user?.user_id?.toString());

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(7);

  // Date range filter with Start Date and End Date - 30 days (YYY-MM-DD)
  const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];
  // const endDate = new Date().toISOString().split('T')[0];

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const {
    refetch,
    data: transactionsRes,
    isLoading,
  } = useTransactions({
    walletId: walletData?.data?.wallet_id?.toString() || '',
    startDate,
    // endDate,
    page,
    limit,
  });

  const transactionsResponse = transactionsRes?.data;
  const transactions =
    (transactionsResponse?.transactions as Transaction[]) || [];

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'send', label: 'Sent' },
    { key: 'receive', label: 'Received' },
    { key: 'bill_payment', label: 'Bills' },
    { key: 'deposit', label: 'Deposits' },
  ];

  const filteredTransactions = transactions?.filter((transaction: any) => {
    const matchesSearch = transaction.description
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesFilter =
      selectedFilter === 'all' || transaction.type === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}

      <FlatList
        data={filteredTransactions}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        keyExtractor={(transaction) => transaction.reference_id}
        renderItem={({ item: transaction }) => {
          const transactionId = String(transaction.reference_id);
          return (
            <TransactionItem
              key={transactionId}
              transaction={transaction}
              onPress={() => {
                setSelectedTransaction(transaction as Transaction);
                router.push({
                  pathname: '/transaction/[id]',
                  params: { id: transaction.reference_id },
                });
              }}
            />
          );
        }}
        contentContainerClassName={cn('p-4 pt-2 flex-1', {
          // '': filteredTransactions.length === 0,
        })}
        ListHeaderComponent={
          <View
            style={{
              backgroundColor: colors.white,
              paddingHorizontal: 20,
              paddingVertical: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.gray[200],
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: colors.gray[900],
                }}
              >
                Transaction History
              </Text>
              <TouchableOpacity
                style={{
                  padding: 8,
                  borderRadius: 8,
                  backgroundColor: primary[50],
                }}
              >
                <Download size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View className="mb-4 flex-row items-start bg-gray-50 rounded-lg">
              {/* <Search size={20} color={colors.gray[500]} /> */}
              <Input
                leftIcon={<Search size={20} color={colors.gray[500]} />}
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.nativeEvent.text)}
              />
            </View>

            {/* Filter Tabs */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {filters.map((filter) => (
                <TouchableOpacity
                  key={filter.key}
                  onPress={() => setSelectedFilter(filter.key)}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 20,
                    backgroundColor:
                      selectedFilter === filter.key
                        ? colors.primary
                        : colors.gray[100],
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '500',
                      color:
                        selectedFilter === filter.key
                          ? colors.white
                          : colors.gray[700],
                    }}
                  >
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        }
        ListFooterComponent={
          transactions.length > 0 ? (
            <View className="flex-row bg-transparent items-center justify-center gap-2 my-4 mb-8">
              <Button
                size="sm"
                variant="outline"
                onPress={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <ChevronLeft size={24} color={colors.primary} />
              </Button>

              <Text className="text-gray-500 text-lg">
                {page} of {transactionsResponse?.totalPages || 1}
              </Text>

              <Button
                size="sm"
                variant="outline"
                onPress={() => setPage(page + 1)}
                disabled={page === transactionsResponse?.totalPages}
              >
                <ChevronRight size={24} color={colors.primary} />
              </Button>
            </View>
          ) : null
        }
        ListEmptyComponent={
          isLoading ? (
            <Spinner size={80} loadingText="Loading transactions...." />
          ) : (
            <EmptyState
              title="No Lists Yet"
              message="Create your first todo list to get started"
              icon={<RotateCcw size={48} color={colors.primary} />}
            />
          )
        }
      />
    </SafeAreaView>
  );
}
