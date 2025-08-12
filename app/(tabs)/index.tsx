import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, router } from 'expo-router';
import {
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Send,
  Grid3X3,
  Bell,
} from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { colors } from '@/constants/colors';
import { useTheme } from '@/components/providers/theme-provider';
import { useWalletStore } from '@/stores/walletStore';
import { useTransactions } from '@/services/transaction-services';
import { formatCurrency } from '@/lib/utils';

export default function HomeScreen() {
  const { user } = useAuthStore();
  const {
    balance,
    isBalanceVisible,
    toggleBalanceVisibility,
    refreshBalance,
    isLoading: walletLoading,
  } = useWalletStore();

  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  const { theme } = useTheme();
  const { refetch } = useTransactions();

  const handleRefresh = async () => {
    await Promise.all([refreshBalance(), refetch()]);
  };

  const formatBalance = (amount: number) => {
    return isBalanceVisible ? formatCurrency(amount) : 'ZMW ••••••';
  };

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
            paddingTop: 20,
            paddingBottom: 24,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 24,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: colors.gray[300],
                  marginRight: 12,
                  overflow: 'hidden',
                }}
              >
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
                  }}
                  style={{ width: 48, height: 48 }}
                  resizeMode="cover"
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
                  {user?.firstName || 'Zampost'} {user?.lastName || 'User'}
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[500],
                  }}
                >
                  Premium member
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: colors.white,
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: colors.border,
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
              backgroundColor: colors.primary[500],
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

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 20,
              }}
            >
              <View>
                <Text
                  style={{
                    fontSize: 16,
                    color: 'rgba(255, 255, 255, 0.8)',
                    marginBottom: 8,
                  }}
                >
                  Balance
                </Text>
                <Text
                  style={{
                    fontSize: 32,
                    fontWeight: 'bold',
                    color: colors.white,
                  }}
                >
                  {formatBalance(balance.available)}
                </Text>
              </View>
              <TouchableOpacity onPress={toggleBalanceVisibility}>
                {isBalanceVisible ? (
                  <Eye size={24} color="rgba(255, 255, 255, 0.8)" />
                ) : (
                  <EyeOff size={24} color="rgba(255, 255, 255, 0.8)" />
                )}
              </TouchableOpacity>
            </View>

            <View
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
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: colors.white,
                  letterSpacing: 2,
                }}
              >
                VISA
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-around' }}
          >
            <TouchableOpacity
              onPress={() => router.push('/deposit')}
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
                  shadowColor: colors.light.border,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <Plus size={24} color={colors.gray[700]} />
              </View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  color: colors.gray[700],
                  textAlign: 'center',
                }}
              >
                Top Up
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/history')}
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
                  shadowColor: colors.border,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <RotateCcw size={24} color={colors.gray[700]} />
              </View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  color: colors.gray[700],
                  textAlign: 'center',
                }}
              >
                Receive
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/transfer')}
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
                  shadowColor: colors.border,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <Send size={24} color={colors.gray[700]} />
              </View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  color: colors.gray[700],
                  textAlign: 'center',
                }}
              >
                Send
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/bills')}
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
                  shadowColor: colors.border,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <Grid3X3 size={24} color={colors.gray[700]} />
              </View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  color: colors.gray[700],
                  textAlign: 'center',
                }}
              >
                More
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
