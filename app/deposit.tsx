import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ChevronRight, Smartphone } from 'lucide-react-native';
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
import { useTheme } from '@/components/providers/theme-provider';
import { PHONE_NUMBER_PATTERN, normalizePhone } from '@/constants';
import { useDepositMoney } from '@/services/transaction-services';
import { cn } from '@/lib/utils';

const depositSchema = z.object({
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Amount must be greater than 0',
    ),
  phoneNumber: z.string().optional(),
  reference: z.string().optional(),
});

const mobileDetailsSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, 'Phone number is required')
    .regex(PHONE_NUMBER_PATTERN, 'Please enter a valid mobile number'),
});

type DepositFormData = z.infer<typeof depositSchema>;
type MobileDetailsData = z.infer<typeof mobileDetailsSchema>;
type DepositMethod = 'mobile';
type DepositStep = 'method' | 'amount' | 'details' | 'confirmation';

const depositMethods = [
  {
    id: 'mobile' as DepositMethod,
    title: 'Mobile Money',
    description: 'MTN, Airtel or Zamtel',
    icon: Smartphone,
    processingTime: 'Settles within seconds',
  },
];

const QUICK_AMOUNTS = [50, 100, 200, 500, 1000];

export default function DepositScreen() {
  const { palette } = useTheme();
  const [currentStep, setCurrentStep] = useState<DepositStep>('amount');
  const [selectedMethod, setSelectedMethod] = useState<DepositMethod | null>(
    null,
  );
  const [depositData, setDepositData] = useState<DepositFormData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const depositMutation = useDepositMoney();

  const {
    control: amountControl,
    handleSubmit: handleAmountSubmit,
    formState: { errors: amountErrors },
    reset: resetAmount,
    setValue: setAmountValue,
    watch: watchAmount,
  } = useForm<DepositFormData>({
    resolver: zodResolver(depositSchema),
    defaultValues: { amount: '', reference: '' },
  });

  const {
    control: mobileControl,
    handleSubmit: handleMobileSubmit,
    formState: { errors: mobileErrors },
  } = useForm<MobileDetailsData>({
    resolver: zodResolver(mobileDetailsSchema),
  });

  const selectedMethodData = depositMethods.find((m) => m.id === selectedMethod);

  const handleAmountNext = (data: DepositFormData) => {
    setDepositData(data);
    setCurrentStep('method');
  };

  const handleMethodSelect = (method: DepositMethod) => {
    setSelectedMethod(method);
    setCurrentStep('details');
  };

  const handleDetailsSubmit = (data: any) => {
    setDepositData((prev) => ({ ...(prev as DepositFormData), ...data }));
    setCurrentStep('confirmation');
  };

  const handleConfirmDeposit = async () => {
    if (!depositData || !selectedMethod) return;
    setIsProcessing(true);
    try {
      await depositMutation.mutateAsync({
        phone: normalizePhone(String(depositData?.phoneNumber)),
        amount: Number(depositData.amount),
      });
      Alert.alert(
        'Deposit submitted',
        `Your top-up of ZMW ${depositData.amount} is in flight. You'll receive a USSD prompt shortly.`,
        [
          {
            text: 'Done',
            onPress: () => {
              resetAmount();
              setSelectedMethod(null);
              setDepositData(null);
              setCurrentStep('amount');
              router.back();
            },
          },
        ],
      );
    } catch (error) {
      console.error('Deposit error', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBack = () => {
    setIsProcessing(false);
    if (currentStep === 'amount') {
      router.back();
      return;
    }
    if (currentStep === 'method') setCurrentStep('amount');
    if (currentStep === 'details') setCurrentStep('method');
    if (currentStep === 'confirmation') setCurrentStep('details');
  };

  const stepTitle =
    currentStep === 'amount'
      ? 'Top up'
      : currentStep === 'method'
        ? 'Choose method'
        : currentStep === 'details'
          ? selectedMethodData?.title ?? 'Details'
          : 'Confirm';

  const stepEyebrow =
    currentStep === 'amount'
      ? 'Deposit · Step 1 of 3'
      : currentStep === 'method'
        ? 'Deposit · Step 2 of 3'
        : currentStep === 'details'
          ? 'Deposit · Step 3 of 3'
          : 'Deposit · Review';

  const amount = watchAmount('amount');

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background" edges={['top']}>
      <AppBar
        showBack
        eyebrow={stepEyebrow}
        title={stepTitle}
        classNames={{ container: 'pb-2' }}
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
        {currentStep === 'amount' && (
          <Card variant="elevated" className="border border-border dark:border-dark-border">
            <Eyebrow>Amount</Eyebrow>
            <Text
              style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
              className="mt-1 mb-5 text-sm text-muted-foreground dark:text-dark-muted-foreground"
            >
              How much would you like to add to your wallet?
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

            <Controller
              control={amountControl}
              name="reference"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Reference (optional)"
                  placeholder="Salary advance, gift, etc."
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={amountErrors.reference?.message}
                />
              )}
            />

            <Eyebrow className="mt-2 mb-3">Quick amounts</Eyebrow>
            <View className="mb-5 flex-row flex-wrap gap-2">
              {QUICK_AMOUNTS.map((a) => (
                <Pressable
                  key={a}
                  onPress={() => setAmountValue('amount', a.toString())}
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
              onPress={handleAmountSubmit(handleAmountNext)}
            >
              Continue
            </Button>
          </Card>
        )}

        {currentStep === 'method' && (
          <View>
            <Eyebrow>Choose how to fund</Eyebrow>
            <Text
              style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
              className="mt-1 mb-6 text-2xl text-foreground dark:text-dark-foreground"
            >
              Pick a method.
            </Text>
            {depositMethods.map((method) => {
              const IconComponent = method.icon;
              return (
                <Pressable
                  key={method.id}
                  onPress={() => handleMethodSelect(method.id)}
                  className="mb-3 flex-row items-center rounded-3xl border border-border bg-elevated p-4 dark:border-dark-border dark:bg-dark-elevated"
                >
                  <View className="mr-4 h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 dark:bg-primary-900/30">
                    <IconComponent size={20} color={palette.primary} />
                  </View>
                  <View className="flex-1">
                    <Text
                      style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                      className="text-base text-foreground dark:text-dark-foreground"
                    >
                      {method.title}
                    </Text>
                    <Text className="mt-0.5 text-xs text-muted-foreground dark:text-dark-muted-foreground">
                      {method.description} · {method.processingTime}
                    </Text>
                  </View>
                  <ChevronRight size={18} color={palette.mutedForeground} />
                </Pressable>
              );
            })}
          </View>
        )}

        {currentStep === 'details' && selectedMethod === 'mobile' && (
          <Card variant="elevated" className="border border-border dark:border-dark-border">
            <Eyebrow>Mobile money</Eyebrow>
            <Text className="mt-1 mb-5 text-sm text-muted-foreground dark:text-dark-muted-foreground">
              Enter the number where you'd like the USSD prompt to arrive.
            </Text>
            <Controller
              control={mobileControl}
              name="phoneNumber"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Mobile number"
                  placeholder="0977 123 456"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={mobileErrors.phoneNumber?.message}
                  keyboardType="phone-pad"
                />
              )}
            />
            <Button
              variant="primary"
              size="lg"
              onPress={handleMobileSubmit(handleDetailsSubmit)}
            >
              Continue
            </Button>
          </Card>
        )}

        {currentStep === 'confirmation' && depositData && selectedMethodData && (
          <View className={cn('gap-4')}>
            <Card variant="elevated" className="border border-border dark:border-dark-border">
              <Eyebrow>Review</Eyebrow>
              <View className="mt-3">
                <Money value={Number(depositData.amount) || 0} size="hero" />
              </View>
              <View className="mt-5 gap-3 border-t border-hairline dark:border-dark-hairline pt-4">
                <Row label="Method" value={selectedMethodData.title} />
                <Row label="Processing" value={selectedMethodData.processingTime} />
                {depositData.phoneNumber ? (
                  <Row label="Mobile" value={String(depositData.phoneNumber)} />
                ) : null}
                {depositData.reference ? (
                  <Row label="Reference" value={String(depositData.reference)} />
                ) : null}
                <Row label="Fee" value="ZMW 0.00" />
              </View>
            </Card>

            <Button
              variant="primary"
              size="lg"
              isLoading={isProcessing}
              loadingText="Submitting"
              onPress={handleConfirmDeposit}
            >
              Confirm deposit
            </Button>
            <Button variant="outline" onPress={handleBack}>
              Back to details
            </Button>
          </View>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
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
