import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Eye,
  EyeOff,
  Send,
  Plus,
  Minus,
  Zap,
  Bell,
  Smartphone,
  Building2,
  User,
} from 'lucide-react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/authStore';
import { useWalletStore } from '@/stores/walletStore';
import { useTransactions, useSendMoney } from '@/services/transaction-services';
import { colors } from '@/constants/colors';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { QuickActionButton } from '@/components/QuickActionButton';
import { Spinner } from '@/components/ui/spinner';
import { TransactionItem } from '@/components/TransactionItem';

const transferSchema = z.object({
  recipient: z.string().min(1, 'Recipient is required'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Amount must be greater than 0',
    ),
  description: z.string().min(1, 'Description is required'),
});

type TransferFormData = z.infer<typeof transferSchema>;

export default function HomeScreen() {
  const { user } = useAuthStore();
  const {
    balance,
    isBalanceVisible,
    toggleBalanceVisibility,
    refreshBalance,
    isLoading: walletLoading,
  } = useWalletStore();
  const {
    data: transactions,
    isLoading: transactionsLoading,
    refetch,
  } = useTransactions();
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [transferType, setTransferType] = useState<'wallet' | 'bank'>('wallet');
  const sendMoneyMutation = useSendMoney();

  const recentTransactions = transactions?.slice(0, 5) || [];

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      recipient: '',
      amount: '',
      description: '',
    },
  });

  const handleRefresh = async () => {
    await Promise.all([refreshBalance(), refetch()]);
  };

  const formatBalance = (amount: number) => {
    return isBalanceVisible
      ? `${balance.currency} ${amount.toFixed(2)}`
      : '••••••';
  };

  const onSubmit = async (data: TransferFormData) => {
    try {
      await sendMoneyMutation.mutateAsync({
        recipient: data.recipient,
        amount: Number(data.amount),
        description: data.description,
      });

      Alert.alert(
        'Transfer Successful',
        `ZMW ${data.amount} has been sent to ${data.recipient}`,
        [
          {
            text: 'OK',
            onPress: () => {
              reset();
              setShowTransferForm(false);
            },
          },
        ],
      );
    } catch {
      Alert.alert('Transfer Failed', 'Please try again.');
    }
  };

  if (showTransferForm) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        {/* Header */}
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
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text
              style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: colors.gray[900],
              }}
            >
              Send Money
            </Text>
            <TouchableOpacity onPress={() => setShowTransferForm(false)}>
              <Text
                style={{
                  color: colors.primary[500],
                  fontSize: 16,
                  fontWeight: '500',
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
          <Text
            style={{
              fontSize: 14,
              color: colors.gray[600],
              marginTop: 4,
            }}
          >
            Transfer money to friends and family
          </Text>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Transfer Type Selection */}
          <Card style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.gray[900],
                marginBottom: 16,
              }}
            >
              Transfer Type
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 16,
                  borderRadius: 8,
                  borderWidth: 2,
                  borderColor:
                    transferType === 'wallet'
                      ? colors.primary[500]
                      : colors.gray[200],
                  backgroundColor:
                    transferType === 'wallet'
                      ? colors.primary[50]
                      : colors.white,
                }}
                onPress={() => setTransferType('wallet')}
              >
                <Smartphone
                  size={20}
                  color={
                    transferType === 'wallet'
                      ? colors.primary[500]
                      : colors.gray[500]
                  }
                />
                <Text
                  style={{
                    marginLeft: 8,
                    fontSize: 14,
                    fontWeight: '500',
                    color:
                      transferType === 'wallet'
                        ? colors.primary[500]
                        : colors.gray[700],
                  }}
                >
                  Wallet
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 16,
                  borderRadius: 8,
                  borderWidth: 2,
                  borderColor:
                    transferType === 'bank'
                      ? colors.primary[500]
                      : colors.gray[200],
                  backgroundColor:
                    transferType === 'bank' ? colors.primary[50] : colors.white,
                }}
                onPress={() => setTransferType('bank')}
              >
                <Building2
                  size={20}
                  color={
                    transferType === 'bank'
                      ? colors.primary[500]
                      : colors.gray[500]
                  }
                />
                <Text
                  style={{
                    marginLeft: 8,
                    fontSize: 14,
                    fontWeight: '500',
                    color:
                      transferType === 'bank'
                        ? colors.primary[500]
                        : colors.gray[700],
                  }}
                >
                  Bank
                </Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* Transfer Form */}
          <Card>
            <Controller
              control={control}
              name="recipient"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={
                    transferType === 'wallet'
                      ? 'Mobile Number'
                      : 'Account Number'
                  }
                  placeholder={
                    transferType === 'wallet'
                      ? '+260 977 123 456'
                      : 'Enter account number'
                  }
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.recipient?.message}
                  keyboardType={
                    transferType === 'wallet' ? 'phone-pad' : 'default'
                  }
                />
              )}
            />

            <Controller
              control={control}
              name="amount"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Amount (ZMW)"
                  placeholder="0.00"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.amount?.message}
                  keyboardType="numeric"
                />
              )}
            />

            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Description"
                  placeholder="What's this for?"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.description?.message}
                  multiline
                  numberOfLines={3}
                  // inputStyle={{ height: 80, textAlignVertical: 'top' }}
                />
              )}
            />

            <Button
              onPress={handleSubmit(onSubmit)}
              isLoading={sendMoneyMutation.isPending}
            >
              Send Money
            </Button>
          </Card>

          {/* Recent Recipients */}
          <Card style={{ marginTop: 20 }}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.gray[900],
                marginBottom: 16,
              }}
            >
              Recent Recipients
            </Text>
            {['John Mwanza', 'Mary Banda', 'Peter Phiri'].map((name, index) => (
              <TouchableOpacity
                key={index}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 12,
                  borderBottomWidth: index < 2 ? 1 : 0,
                  borderBottomColor: colors.gray[200],
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: colors.primary[100],
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 12,
                  }}
                >
                  <User size={20} color={colors.primary[500]} />
                </View>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: colors.gray[900],
                  }}
                >
                  {name}
                </Text>
              </TouchableOpacity>
            ))}
          </Card>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView
        style={{ flex: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={walletLoading}
            onRefresh={handleRefresh}
            tintColor={colors.primary[500]}
          />
        }
      >
        {/* Header */}
        <View
          style={{
            backgroundColor: colors.primary[500],
            paddingHorizontal: 20,
            paddingVertical: 20,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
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
            <View>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.primary[100],
                  marginBottom: 4,
                }}
              >
                Good morning,
              </Text>
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: '600',
                  color: colors.white,
                }}
              >
                {user?.firstName} {user?.lastName}
              </Text>
            </View>
            <TouchableOpacity
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.primary[600],
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Bell size={20} color={colors.white} />
            </TouchableOpacity>
          </View>

          {/* Balance Card */}
          <Card
            style={{
              backgroundColor: colors.white,
              marginBottom: 0,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: colors.gray[600],
                  fontWeight: '500',
                }}
              >
                Available Balance
              </Text>
              <TouchableOpacity onPress={toggleBalanceVisibility}>
                {isBalanceVisible ? (
                  <Eye size={20} color={colors.gray[500]} />
                ) : (
                  <EyeOff size={20} color={colors.gray[500]} />
                )}
              </TouchableOpacity>
            </View>
            <Text
              style={{
                fontSize: 32,
                fontWeight: 'bold',
                color: colors.gray[900],
                marginBottom: 8,
              }}
            >
              {formatBalance(balance.available)}
            </Text>
            {balance.pending > 0 && (
              <Text
                style={{
                  fontSize: 12,
                  color: colors.warning,
                }}
              >
                {formatBalance(balance.pending)} pending
              </Text>
            )}
          </Card>
        </View>

        {/* Quick Actions */}
        <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: '600',
              color: colors.gray[900],
              marginBottom: 16,
            }}
          >
            Quick Actions
          </Text>
          <Card>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-around' }}
            >
              <QuickActionButton
                title="Send"
                icon={Send}
                onPress={() => setShowTransferForm(true)}
                color={colors.secondary[500]}
              />
              <QuickActionButton
                title="Deposit"
                icon={Plus}
                onPress={() => router.push('/deposit')}
                color={colors.success}
              />
              <QuickActionButton
                title="Withdraw"
                icon={Minus}
                onPress={() => router.push('/withdraw')}
                color={colors.warning}
              />
              <QuickActionButton
                title="Bills"
                icon={Zap}
                onPress={() => router.push('/bills')}
                color={colors.primary[500]}
              />
            </View>
          </Card>
        </View>

        {/* Recent Transactions */}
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
            <Spinner size={'large'} />
          ) : recentTransactions.length > 0 ? (
            recentTransactions.map((transaction) => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                onPress={() =>
                  router.push({
                    pathname: '/transaction/[id]',
                    params: { id: transaction.id },
                  })
                }
              />
            ))
          ) : (
            <Card>
              <Text
                style={{
                  textAlign: 'center',
                  color: colors.gray[500],
                  fontSize: 16,
                  paddingVertical: 20,
                }}
              >
                No transactions yet
              </Text>
            </Card>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
