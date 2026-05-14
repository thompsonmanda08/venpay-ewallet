import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { AlertTriangle, Zap } from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import AppBar from '@/components/ui/appbar';
import { AlertBox } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Eyebrow, Money } from '@/components/ui/typography';
import { useTheme } from '@/components/providers/theme-provider';
import { PinAuthorisation } from '@/components/ui/pin-authorisation';
import { resolveBillerLogo } from '@/constants/images';
import { useUserProfile, useWallet } from '@/services/account-services';
import { useBillers } from '@/services/biller-services';
import { usePayBills } from '@/services/transaction-services';
import { User } from '@/types';

const billPaymentSchema = z.object({
  meter_number: z.string().min(1, 'Account/meter number is required'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Amount must be greater than 0',
    ),
  beneficiary_name: z.string().min(1, 'Customer name is required'),
  service_provider: z.string().min(1, 'Provider is required'),
});

type BillPaymentFormData = z.infer<typeof billPaymentSchema>;

export default function BillPaymentScreen() {
  const { billerId } = useLocalSearchParams<{ billerId: string }>();
  const { palette } = useTheme();
  const { data: billers, isLoading: billersLoading } = useBillers();
  const payBillMutation = usePayBills();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [formData, setFormData] = useState<BillPaymentFormData | null>(null);
  const [confirmPIN, setConfirmPIN] = useState({
    pin: '',
    enterPIN: false,
    isConfirmed: false,
  });

  const updateConfirmPIN = (fields: Partial<typeof confirmPIN>) =>
    setConfirmPIN((prev) => ({ ...prev, ...fields }));

  const biller = billers?.find((b) => b.id === billerId);

  const { data: userProfile } = useUserProfile();
  const user = userProfile?.data as User;
  const { data: walletData } = useWallet(user?.user_id?.toString());
  const balance = parseFloat(walletData?.data?.available_balance || '0');

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<BillPaymentFormData>({
    resolver: zodResolver(billPaymentSchema),
    defaultValues: {
      service_provider: biller?.name || 'BGS',
      meter_number: '',
      amount: '',
      beneficiary_name: '',
    },
  });

  const onSubmit = (data: BillPaymentFormData) => {
    if (balance < Number(data.amount)) {
      Alert.alert(
        'Insufficient balance',
        'You do not have enough funds to cover this bill.',
      );
      return;
    }
    setFormData(data);
    setShowConfirmation(true);
  };

  const processPayment = async () => {
    if (!formData || !biller) return;
    try {
      await payBillMutation.mutateAsync({
        service_provider: formData.service_provider,
        meter_number: formData.meter_number,
        amount: Number(formData.amount),
        beneficiary_name: formData.beneficiary_name || 'BGS',
      });
      Alert.alert(
        'Payment sent',
        `Your ${biller.name} bill of ZMW ${formData.amount} is on its way.`,
        [
          {
            text: 'Done',
            onPress: () => {
              reset();
              setShowConfirmation(false);
              setConfirmPIN({ pin: '', enterPIN: false, isConfirmed: false });
              router.back();
            },
          },
        ],
      );
    } catch {
      Alert.alert('Payment failed', 'Please try again.');
      setShowConfirmation(false);
    }
  };

  const requestPinAuthorisation = () => {
    if (!formData || !biller) return;
    updateConfirmPIN({ enterPIN: true });
  };

  if (billersLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
        <Spinner loadingText="Loading biller" />
      </SafeAreaView>
    );
  }

  if (!biller) {
    return (
      <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
        <AppBar showBack title="Not found" />
        <View className="flex-1 items-center justify-center px-8">
          <Text
            style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
            className="text-2xl text-foreground dark:text-dark-foreground"
          >
            Biller missing
          </Text>
          <Text className="mt-2 text-center text-sm text-muted-foreground dark:text-dark-muted-foreground">
            We couldn't find that biller. Go back and pick another.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (showConfirmation && formData) {
    return (
      <SafeAreaView
        className="flex-1 bg-background dark:bg-dark-background"
        edges={['top']}
      >
        <AppBar showBack title="Confirm" eyebrow={`Pay ${biller.name}`} />
        <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 80 }}>
          <Card
            variant="elevated"
            className="items-center border border-border dark:border-dark-border"
          >
            <View className="mb-4 h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-surface dark:bg-dark-surface">
              {(() => {
                const localLogo = resolveBillerLogo(
                  biller.name,
                  biller.category,
                );
                if (localLogo) {
                  return (
                    <Image
                      source={localLogo}
                      style={{ width: 64, height: 64 }}
                      resizeMode="contain"
                    />
                  );
                }
                return biller.logo ? (
                  <Image
                    source={{ uri: biller.logo }}
                    style={{ width: 64, height: 64 }}
                  />
                ) : (
                  <Zap size={24} color={palette.primary} />
                );
              })()}
            </View>
            <Eyebrow>{biller.category}</Eyebrow>
            <Text
              style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
              className="mt-1 text-xl text-foreground dark:text-dark-foreground"
            >
              {biller.name}
            </Text>
            <View className="mt-4">
              <Money value={Number(formData.amount) || 0} size="hero" />
            </View>
          </Card>

          <Card
            variant="elevated"
            className="mt-4 border border-border dark:border-dark-border"
          >
            <Eyebrow>Details</Eyebrow>
            <View className="mt-4 gap-4">
              <Field
                label="Account / meter"
                value={formData.meter_number}
                mono
              />
              <Field label="Customer" value={formData.beneficiary_name} />
              <Field label="Provider" value={formData.service_provider} />
            </View>
          </Card>

          <View className="mt-4">
            <AlertBox
              tone="warning"
              Icon={<AlertTriangle size={16} color={palette.warning} />}
              text="Please review the details. Bill payments cannot be reversed once processed."
            />
          </View>

          <View className="mt-6 gap-3">
            <Button
              variant="primary"
              size="lg"
              onPress={requestPinAuthorisation}
              isLoading={payBillMutation.isPending}
              loadingText="Processing"
            >
              Authorise with PIN
            </Button>
            <Button
              variant="outline"
              onPress={() => setShowConfirmation(false)}
            >
              Cancel
            </Button>
          </View>
        </ScrollView>

        <PinAuthorisation
          visible={confirmPIN.enterPIN}
          onComplete={(pin) => {
            updateConfirmPIN({ pin, enterPIN: false, isConfirmed: true });
            processPayment();
          }}
          onClose={() => updateConfirmPIN({ enterPIN: false })}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      className="flex-1 bg-background dark:bg-dark-background"
      edges={['top']}
    >
      <AppBar showBack title={biller.name} eyebrow={biller.category} />
      <ScrollView
        contentContainerStyle={{ padding: 24, paddingBottom: 80 }}
        keyboardShouldPersistTaps="handled"
      >
        <Card
          variant="elevated"
          className="mb-4 flex-row items-center border border-border dark:border-dark-border"
        >
          <View className="mr-4 h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-surface dark:bg-dark-surface">
            {(() => {
              const localLogo = resolveBillerLogo(biller.name, biller.category);
              if (localLogo) {
                return (
                  <Image
                    source={localLogo}
                    style={{ width: 56, height: 56 }}
                    resizeMode="contain"
                  />
                );
              }
              return biller.logo ? (
                <Image
                  source={{ uri: biller.logo }}
                  style={{ width: 56, height: 56 }}
                />
              ) : (
                <Zap size={22} color={palette.primary} />
              );
            })()}
          </View>
          <View className="flex-1">
            <Text
              style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
              className="text-base text-foreground dark:text-dark-foreground"
            >
              {biller.name}
            </Text>
            <Text
              style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
              className="mt-0.5 text-xs text-muted-foreground dark:text-dark-muted-foreground"
            >
              {biller.description}
            </Text>
          </View>
        </Card>

        <Card
          variant="elevated"
          className="border border-border dark:border-dark-border"
        >
          <Eyebrow>Payment details</Eyebrow>
          <View className="mt-3">
            <Controller
              control={control}
              name="meter_number"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Account / meter"
                  placeholder="Enter the number printed on your bill"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.meter_number?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="beneficiary_name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Customer name"
                  placeholder="As it appears on the bill"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.beneficiary_name?.message}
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
            <Button
              variant="primary"
              size="lg"
              onPress={handleSubmit(onSubmit)}
            >
              Review payment
            </Button>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const Field = ({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) => (
  <View>
    <Text
      style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
      className="text-[11px] uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
    >
      {label}
    </Text>
    <Text
      style={{
        fontFamily: mono
          ? 'JetBrainsMono_500Medium'
          : 'PlusJakartaSans_600SemiBold',
      }}
      className="mt-1 text-sm text-foreground dark:text-dark-foreground"
    >
      {value}
    </Text>
  </View>
);
