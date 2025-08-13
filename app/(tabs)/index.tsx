import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, router } from 'expo-router';
import {
  Eye,
  EyeOff,
  RotateCcw,
  Send,
  Bell,
  HandCoinsIcon,
  BanknoteIcon,
  ClipboardListIcon,
} from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { colors, primary } from '@/constants/colors';
import { useWalletStore } from '@/stores/walletStore';
import { useTransactions } from '@/services/transaction-services';
import { formatCurrency } from '@/lib/utils';
import { useUserProfile, useWallet } from '@/services/account-services';
import { UserAvatar } from '@/components/UserAvatar';
import { useQueryClient } from '@tanstack/react-query';
import { Spinner } from '@/components/ui/spinner';
import { TransactionItem } from '@/components/TransactionItem';
import { SendMoneyForm } from '@/components/SendMoneyModal';
import { Transaction, User } from '@/types';
import { EmptyState } from '@/components/EmptyState';
import { PINModal } from '@/components/WithdrawMoneyPIN';
import { MAX_PIN_LENGTH } from '@/constants';

export default function HomeScreen() {
  const queryClient = useQueryClient();
  const { isBalanceVisible, toggleBalanceVisibility } = useWalletStore();

  const { isAuthenticated, setUser, user: currentUser } = useAuthStore();

  const { setSelectedTransaction } = useWalletStore();

  const { data: userProfile } = useUserProfile();
  const user = (currentUser || userProfile?.data) as User;

  // Use new wallet hook
  const {
    data: walletData,
    isLoading: walletLoading,
    refetch: refetchWallet,
  } = useWallet(user?.user_id?.toString());

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  const {
    refetch,
    data: transactionsRes,
    isLoading: transactionsLoading,
  } = useTransactions({
    walletId: walletData?.data?.wallet_id?.toString() || '',
    page: 1,
    limit: 6,
  });

  const recentTransactions =
    (transactionsRes?.data?.transactions as Transaction[]) || [];

  // Get wallet balance from API response
  const balance = walletData?.data?.available_balance || 0;

  const [showTransferForm, setShowTransferForm] = useState(false);

  const handleRefresh = async () => {
    await Promise.all([refetchWallet(), refetch()]);
    queryClient.invalidateQueries();
  };

  const formatBalance = (
    amount: number | string | undefined | null,
  ): string => {
    // Handle all cases where amount might be invalid
    const numericAmount =
      typeof amount === 'number'
        ? amount
        : typeof amount === 'string'
          ? parseFloat(amount)
          : 0;

    // Ensure we have a valid number (handle NaN cases from parseFloat)
    const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0;

    return isBalanceVisible ? formatCurrency(safeAmount) : 'ZMW ••••••';
  };

  useEffect(() => {
    if (!currentUser && userProfile?.data) {
      setUser(userProfile?.data);
    }
  }, [currentUser, userProfile?.data, setUser]);

  const QUICK_ACTIONS = [
    {
      title: 'Send ',
      Icon: Send,
      onPress: () => setShowTransferForm(true),
    },

    {
      title: 'Deposit',
      Icon: HandCoinsIcon,
      onPress: () => {
        router.push('/deposit');
      },
    },
    {
      title: 'Withdraw',
      Icon: BanknoteIcon,
      onPress: () => {
        router.push('/withdraw');
      },
    },
    {
      title: 'History',
      Icon: RotateCcw,
      onPress: () => {
        router.push('/(tabs)/history');
      },
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={walletLoading}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={{
            paddingHorizontal: 20,
            paddingTop: Platform.OS === 'ios' ? 20 : 40,
            paddingBottom: 24,
          }}
        >
          <View className="flex-row items-center justify-between mb-6">
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                className=""
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: colors.gray[300],
                  marginRight: 12,
                  overflow: 'hidden',
                }}
              >
                <UserAvatar
                  name={`${user?.first_name} ${user?.last_name}`}
                  size={48}
                  // style={{ width: 48, height: 48 }}
                  // resizeMode="cover"
                />
              </View>
              <View>
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: '600',
                    color: colors.gray[900],
                    marginBottom: 2,
                  }}
                >
                  {user?.first_name} {user?.last_name}
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[500],
                  }}
                >
                  {user?.phone}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: colors.white,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 8,
                shadowColor: colors.gray[400],
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <Bell size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Balance Card */}
          <View
            style={{
              backgroundColor: colors.primary,
              borderRadius: 20,
              padding: 24,
              marginBottom: 24,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Gradient overlay circles */}
            <View
              style={{
                position: 'absolute',
                top: -40,
                right: -40,
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              }}
            />
            <View
              style={{
                position: 'absolute',
                bottom: -20,
                left: -20,
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
              }}
            />

            <View className="absolute top-5 right-6">
              {!user?.user_id || walletLoading ? (
                <ActivityIndicator
                  size="small"
                  color="rgba(255, 255, 255, 0.8)"
                />
              ) : (
                <TouchableOpacity onPress={toggleBalanceVisibility}>
                  {isBalanceVisible ? (
                    <Eye size={24} color="rgba(255, 255, 255, 0.8)" />
                  ) : (
                    <EyeOff size={24} color="rgba(255, 255, 255, 0.8)" />
                  )}
                </TouchableOpacity>
              )}
            </View>

            <View className="relative flex-row justify-center items-center">
              <View className="items-center justify-center w-full">
                <Text className="font-medium text-xl text-white/80 mb-4">
                  Balance
                </Text>
                <Text className="font-black text-4xl text-white mb-4">
                  {formatBalance(balance)}
                </Text>
              </View>
            </View>

            {/* <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View>
                <Text
                  style={{
                    fontSize: 14,
                    color: 'rgba(255, 255, 255, 0.6)',
                    marginBottom: 4,
                  }}
                >
                  1234 •••• •••• 5678
                </Text>
              </View>

              <View className="rounded-md bg-white">
                <Image
                  source={images.logoIcon}
                  className="w-[60px] h-[40px]"
                  resizeMode="contain"
                />
              </View>
            </View> */}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
          <View className="flex-row justify-around">
            {QUICK_ACTIONS.map(({ onPress, Icon, title }, index) => (
              <TouchableOpacity
                key={index}
                onPress={onPress}
                style={{
                  alignItems: 'center',
                  flex: 1,
                }}
                activeOpacity={0.8}
              >
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                    backgroundColor: colors.white,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginBottom: 8,
                    shadowColor: colors.gray[400],
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                    elevation: 3,
                  }}
                >
                  <Icon size={24} color={colors.primary} />
                </View>
                <Text className="text-center text-primary font-medium">
                  {title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* RECENT TRANSACTIONS */}
        <View
          style={{ paddingHorizontal: 20, marginTop: 24, marginBottom: 20 }}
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
                fontSize: 18,
                fontWeight: '600',
                color: colors.gray[900],
              }}
            >
              Recent Transactions
            </Text>
            <TouchableOpacity onPress={() => router.push('/history')}>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.primary[500],
                  fontWeight: '500',
                }}
              >
                View All
              </Text>
            </TouchableOpacity>
          </View>

          {transactionsLoading ? (
            <Spinner
              size={80}
              loadingText="Please wait..."
              classNames={{
                base: 'mt-12 mb-12',
              }}
            />
          ) : recentTransactions.length > 0 ? (
            recentTransactions.map((transaction) => (
              <TransactionItem
                key={transaction.reference_id}
                transaction={transaction}
                onPress={() => {
                  setSelectedTransaction(transaction as Transaction);
                  router.push({
                    pathname: '/transaction/[id]',
                    params: { id: transaction.reference_id },
                  });
                }}
              />
            ))
          ) : (
            <EmptyState
              title="No transactions"
              classNames={{
                title: 'text-primary',

                wrapper: 'pt-20 pb-20',
              }}
              message="You do not have any transactions yet."
              icon={<ClipboardListIcon color={primary[200]} size={80} />}
            />
          )}
        </View>
      </ScrollView>

      <SendMoneyForm
        visible={showTransferForm}
        onClose={() => setShowTransferForm(false)}
      />
    </SafeAreaView>
  );
}
