import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import AppBar from '@/components/ui/appbar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Eyebrow, Money } from '@/components/ui/typography';
import { PinAuthorisation } from '@/components/ui/pin-authorisation';
import { useUserProfile, useWallet } from '@/services/account-services';
import { useWithdrawMoney } from '@/services/transaction-services';
import { User } from '@/types';

const withdrawSchema = z.object({
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Amount must be greater than 0',
    ),
});

type WithdrawFormData = z.infer<typeof withdrawSchema>;
type WithdrawStep = 'amount' | 'confirmation';

const QUICK_AMOUNTS = [50, 100, 200, 500];

export default function WithdrawScreen() {
  const { data: userProfile } = useUserProfile();
  const user = userProfile?.data as User;
  const { data: walletData, refetch: refetchWallet } = useWallet(
    user?.user_id?.toString(),
  );
  const balance = parseFloat(walletData?.data?.available_balance || '0');
  const walletId = walletData?.data?.wallet_id;

  const [currentStep, setCurrentStep] = useState<WithdrawStep>('amount');
  const [withdrawData, setWithdrawData] = useState<WithdrawFormData | null>(
    null,
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmPIN, setConfirmPIN] = useState({
    pin: '',
    enterPIN: false,
    isConfirmed: false,
  });

  const updateConfirmPIN = (fields: Partial<typeof confirmPIN>) =>
    setConfirmPIN((prev) => ({ ...prev, ...fields }));

  const withdrawMoneyMutation = useWithdrawMoney();

  const {
    control: amountControl,
    handleSubmit,
    formState: { errors: amountErrors },
    setValue,
    watch,
    reset,
  } = useForm<WithdrawFormData>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: { amount: '' },
  });

  const amount = watch('amount');

  const handleAmountNext = (data: WithdrawFormData) => {
    if (Number(data.amount) > balance) {
      Alert.alert(
        'Insufficient balance',
        'You do not have enough funds for this withdrawal.',
      );
      return;
    }
    setWithdrawData(data);
    setCurrentStep('confirmation');
  };

  const handleConfirmWithdrawal = async () => {
    if (!withdrawData) return;
    setIsProcessing(true);
    try {
      await withdrawMoneyMutation.mutateAsync({
        walletId,
        amount: Number(withdrawData.amount),
      });
      Alert.alert(
        'Withdrawal submitted',
        `Your withdrawal of ZMW ${withdrawData.amount} has been initiated.`,
        [
          {
            text: 'Done',
            onPress: () => {
              reset();
              setWithdrawData(null);
              setCurrentStep('amount');
              setConfirmPIN({ pin: '', enterPIN: false, isConfirmed: false });
              refetchWallet();
              router.back();
            },
          },
        ],
      );
    } catch (error) {
      console.error('Withdraw error', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <SafeAreaView
      className="flex-1 bg-background dark:bg-dark-background"
      edges={['top']}
    >
      <AppBar
        showBack
        eyebrow={
          currentStep === 'amount' ? 'Withdraw · Step 1' : 'Withdraw · Confirm'
        }
        title={currentStep === 'amount' ? 'Cash out' : 'Confirm'}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ padding: 24, paddingBottom: 80 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-5 rounded-3xl border border-border bg-surface px-5 py-4 dark:border-dark-border dark:bg-dark-surface">
            <Eyebrow>Available balance</Eyebrow>
            <Money value={balance} size="md" className="mt-1" />
          </View>

          {currentStep === 'amount' && (
            <Card
              variant="elevated"
              className="border border-border dark:border-dark-border"
            >
              <Eyebrow>Amount</Eyebrow>
              <Text className="mt-1 mb-5 text-sm text-muted-foreground dark:text-dark-muted-foreground">
                How much would you like to withdraw?
              </Text>

              {amount ? (
                <Money value={Number(amount) || 0} size="lg" className="mb-4" />
              ) : null}

              <Controller
                control={amountControl}
                name="amount"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="ZMW"
                    placeholder="0.00"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={amountErrors.amount?.message}
                    keyboardType="numeric"
                  />
                )}
              />

              <Eyebrow className="mt-2 mb-3">Quick amounts</Eyebrow>
              <View className="mb-5 flex-row flex-wrap gap-2">
                {QUICK_AMOUNTS.map((a) => (
                  <Pressable
                    key={a}
                    onPress={() => setValue('amount', a.toString())}
                    className="rounded-full border border-border bg-surface px-4 py-2 dark:border-dark-border dark:bg-dark-surface"
                  >
                    <Text
                      style={{ fontFamily: 'JetBrainsMono_500Medium' }}
                      className="text-xs text-foreground dark:text-dark-foreground"
                    >
                      K {a}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Button
                variant="primary"
                size="lg"
                onPress={handleSubmit(handleAmountNext)}
              >
                Continue
              </Button>
            </Card>
          )}

          {currentStep === 'confirmation' && withdrawData && (
            <View className="gap-4">
              <Card
                variant="elevated"
                className="border border-border dark:border-dark-border"
              >
                <Eyebrow>Review</Eyebrow>
                <View className="mt-3">
                  <Money value={Number(withdrawData.amount) || 0} size="hero" />
                </View>
                <View className="mt-5 gap-3 border-t border-hairline dark:border-dark-hairline pt-4">
                  <Row label="Method" value="Mobile money cash out" />
                  <Row label="Processing" value="Instant" />
                  <Row label="Fee" value="ZMW 0.00" />
                  <Row
                    label="Balance after"
                    value={`ZMW ${(balance - Number(withdrawData.amount)).toFixed(2)}`}
                  />
                </View>
              </Card>

              <Button
                variant="primary"
                size="lg"
                isLoading={isProcessing}
                loadingText="Submitting"
                onPress={() => updateConfirmPIN({ enterPIN: true })}
              >
                Authorise with PIN
              </Button>
              <Button
                variant="outline"
                onPress={() => setCurrentStep('amount')}
              >
                Back
              </Button>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <PinAuthorisation
        visible={confirmPIN.enterPIN}
        onComplete={(pin) => {
          updateConfirmPIN({ pin, enterPIN: false, isConfirmed: true });
          handleConfirmWithdrawal();
        }}
        onClose={() => updateConfirmPIN({ enterPIN: false })}
      />
    </SafeAreaView>
  );
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-row items-center justify-between">
    <Text
      style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
      className="text-xs uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
    >
      {label}
    </Text>
    <Text
      style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
      className="text-sm text-foreground dark:text-dark-foreground"
    >
      {value}
    </Text>
  </View>
);
