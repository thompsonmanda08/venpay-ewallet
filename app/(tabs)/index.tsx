import { useQueryClient } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import {
  ArrowRight,
  BanknoteIcon,
  Bell,
  ClipboardListIcon,
  Eye,
  EyeOff,
  HandCoinsIcon,
  HistoryIcon,
  Send,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { QuickActionButton } from '@/components/QuickActionButton';
import { SendMoneyForm } from '@/components/SendMoneyModal';
import { TransactionItem } from '@/components/TransactionItem';
import { useTheme } from '@/components/providers/theme-provider';
import { Spinner } from '@/components/ui/spinner';
import { Eyebrow, Money } from '@/components/ui/typography';
import { UserAvatar } from '@/components/UserAvatar';
import { useUserProfile, useWallet } from '@/services/account-services';
import { useTransactions } from '@/services/transaction-services';
import { useAuthStore } from '@/stores/authStore';
import { useWalletStore } from '@/stores/walletStore';
import { Transaction, User } from '@/types';

export default function HomeScreen() {
  const queryClient = useQueryClient();
  const { palette } = useTheme();

  const { isBalanceVisible, toggleBalanceVisibility } = useWalletStore();
  const { setSelectedTransaction } = useWalletStore();
  const { isAuthenticated, setUser, user: currentUser } = useAuthStore();

  const { data: userProfile } = useUserProfile();
  const user = (currentUser || userProfile?.data) as User;

  const {
    data: walletData,
    isLoading: walletLoading,
    refetch: refetchWallet,
  } = useWallet(user?.user_id?.toString());

  const {
    refetch,
    data: transactionsRes,
    isLoading: transactionsLoading,
  } = useTransactions({
    walletId: walletData?.data?.wallet_id?.toString() || '',
    page: 1,
    limit: 5,
  });

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  const recentTransactions =
    (transactionsRes?.data?.data?.transactions as Transaction[]) || [];
  const balance = walletData?.data?.available_balance || 0;

  const [showTransferForm, setShowTransferForm] = useState(false);

  const handleRefresh = async () => {
    await Promise.all([refetchWallet(), refetch()]);
    queryClient.invalidateQueries();
  };

  useEffect(() => {
    if (!currentUser && userProfile?.data) {
      setUser(userProfile?.data);
    }
  }, [currentUser, userProfile?.data, setUser]);

  const QUICK_ACTIONS = [
    {
      label: 'Send',
      Icon: Send,
      emphasis: 'primary' as const,
      onPress: () => setShowTransferForm(true),
    },
    {
      label: 'Top up',
      Icon: HandCoinsIcon,
      onPress: () => router.push('/deposit'),
    },
    {
      label: 'Withdraw',
      Icon: BanknoteIcon,
      onPress: () => router.push('/withdraw'),
    },
    {
      label: 'History',
      Icon: HistoryIcon,
      onPress: () => router.push('/(tabs)/history'),
    },
  ];

  const firstName = user?.first_name ?? 'Welcome';
  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 140 }}
        refreshControl={
          <RefreshControl
            refreshing={walletLoading}
            onRefresh={handleRefresh}
            tintColor={palette.mutedForeground}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View
          entering={FadeInDown.duration(450)}
          className="flex-row items-center justify-between px-6 pt-2 pb-6"
        >
          <View className="flex-row items-center">
            <UserAvatar
              name={`${user?.first_name ?? ''} ${user?.last_name ?? ''}`}
              imageUrl={user?.profile_picture}
              size={44}
            />
            <View className="ml-3">
              <Eyebrow>{greeting}</Eyebrow>
              <Text
                style={{
                  fontFamily: 'Fraunces_500Medium',
                  letterSpacing: -0.5,
                }}
                className="text-xl text-foreground dark:text-dark-foreground"
              >
                {firstName}.
              </Text>
            </View>
          </View>
          <Pressable className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated">
            <Bell size={18} color={palette.foreground} />
            <View className="absolute top-3 right-3 h-1.5 w-1.5 rounded-full bg-primary" />
          </Pressable>
        </Animated.View>

        {/* Balance hero */}
        <Animated.View
          entering={FadeInUp.delay(120).duration(550)}
          className="px-6"
        >
          <View className="overflow-hidden rounded-[32px] bg-foreground dark:bg-primary">
            {/* Decorative wash */}
            <View
              pointerEvents="none"
              className="absolute -top-16 -right-12 h-44 w-44 rounded-full bg-primary/30 dark:bg-white/15"
            />
            <View
              pointerEvents="none"
              className="absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-primary/15 dark:bg-white/10"
            />

            <View className="px-6 pt-6 pb-5">
              <View className="flex-row items-center justify-between">
                <Text
                  style={{
                    fontFamily: 'PlusJakartaSans_600SemiBold',
                    letterSpacing: 1.5,
                  }}
                  className="text-[11px] uppercase text-white/60"
                >
                  Available balance
                </Text>
                {walletLoading || !user?.user_id ? (
                  <ActivityIndicator size="small" color="rgba(255,255,255,0.7)" />
                ) : (
                  <Pressable
                    onPress={toggleBalanceVisibility}
                    className="h-9 w-9 items-center justify-center rounded-full bg-white/10"
                  >
                    {isBalanceVisible ? (
                      <Eye size={16} color="#FFFFFF" />
                    ) : (
                      <EyeOff size={16} color="#FFFFFF" />
                    )}
                  </Pressable>
                )}
              </View>

              <View className="mt-4">
                {isBalanceVisible ? (
                  <Money
                    value={Number(balance) || 0}
                    size="hero"
                    className="text-white"
                    style={{ color: '#FFFFFF' }}
                  />
                ) : (
                  <Text
                    style={{
                      fontFamily: 'Fraunces_500Medium',
                      letterSpacing: -1,
                      fontSize: 52,
                      lineHeight: 72,
                      includeFontPadding: false,
                      paddingVertical: 4,
                      color: '#FFFFFF',
                    }}
                  >
                    ZMW ••••••
                  </Text>
                )}
              </View>

              <View className="mt-4 flex-row items-center justify-between border-t border-white/15 pt-4">
                <View>
                  <Text
                    style={{
                      fontFamily: 'PlusJakartaSans_600SemiBold',
                      letterSpacing: 1.5,
                    }}
                    className="text-[10px] uppercase text-white/60"
                  >
                    Account
                  </Text>
                  <Text
                    style={{
                      fontFamily: 'JetBrainsMono_500Medium',
                      letterSpacing: 1,
                    }}
                    className="mt-1 text-xs text-white/90"
                  >
                    {user?.user_id
                      ? `•••• ${String(user.user_id).slice(-4).toUpperCase()}`
                      : '•••• ••••'}
                  </Text>
                </View>
                <Pressable
                  onPress={() => router.push('/(tabs)/history')}
                  className="flex-row items-center rounded-full bg-white/10 px-4 py-2"
                >
                  <Text
                    style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                    className="text-xs text-white"
                  >
                    Statements
                  </Text>
                  <ArrowRight
                    size={14}
                    color="#FFFFFF"
                    style={{ marginLeft: 6 }}
                  />
                </Pressable>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Quick actions */}
        <Animated.View
          entering={FadeInUp.delay(220).duration(550)}
          className="mt-6 px-6"
        >
          <View className="flex-row gap-3">
            {QUICK_ACTIONS.map((action) => (
              <QuickActionButton
                key={action.label}
                label={action.label}
                Icon={action.Icon}
                emphasis={action.emphasis}
                onPress={action.onPress}
              />
            ))}
          </View>
        </Animated.View>

        {/* Recent transactions */}
        <Animated.View
          entering={FadeInUp.delay(320).duration(550)}
          className="mt-10 px-6"
        >
          <View className="mb-2 flex-row items-end justify-between">
            <View>
              <Eyebrow>Activity</Eyebrow>
              <Text
                style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
                className="mt-1 text-2xl text-foreground dark:text-dark-foreground"
              >
                Recent movements
              </Text>
            </View>
            <Pressable onPress={() => router.push('/history')}>
              <Text
                style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                className="text-sm text-primary"
              >
                View all
              </Text>
            </Pressable>
          </View>

          {transactionsLoading ? (
            <Spinner
              size={32}
              tone="muted"
              loadingText="Loading transactions"
              classNames={{ base: 'py-10' }}
            />
          ) : recentTransactions.length > 0 ? (
            <View className="mt-2">
              {recentTransactions.map((transaction, idx) => (
                <TransactionItem
                  key={transaction.reference_id || idx}
                  transaction={transaction}
                  showSeparator={idx !== recentTransactions.length - 1}
                  onPress={() => {
                    setSelectedTransaction(transaction);
                    router.push({
                      pathname: '/transaction/[id]',
                      params: { id: transaction.reference_id },
                    });
                  }}
                />
              ))}
            </View>
          ) : (
            <EmptyState
              title="A clean slate"
              message="Your future transactions will appear here. Send your first payment to get started."
              icon={<ClipboardListIcon color={palette.mutedForeground} size={28} />}
              classNames={{ wrapper: 'py-12' }}
            />
          )}
        </Animated.View>
      </ScrollView>

      <SendMoneyForm
        visible={showTransferForm}
        onClose={() => setShowTransferForm(false)}
      />
    </SafeAreaView>
  );
}
