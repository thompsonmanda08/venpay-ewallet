import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Info } from 'lucide-react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { colors, primary } from '@/constants/colors';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
// import { usePayBill } from '@/services/biller-services';
import { useBillers } from '@/services/biller-services';
import { Card } from '@/components/ui/card';
import { usePayBills } from '@/services/transaction-services';
import { useUserProfile, useWallet } from '@/services/account-services';
import { User } from '@/types';

const billPaymentSchema = z.object({
  meter_number: z.string().min(1, 'Account/Meter number is required'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Amount must be greater than 0',
    ),
  // beneficiary_name: z.string().optional(),
  beneficiary_name: z.string().min(1, 'Name number is required'),
  service_provider: z.string().min(1, 'Name number is required'),
});

type BillPaymentFormData = z.infer<typeof billPaymentSchema>;

export default function BillPaymentScreen() {
  const { billerId } = useLocalSearchParams<{ billerId: string }>();
  const { data: billers, isLoading: billersLoading } = useBillers();
  const payBillMutation = usePayBills();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [formData, setFormData] = useState<BillPaymentFormData | null>(null);

  const biller = billers?.find((b) => b.id === billerId);

  const { data: userProfile } = useUserProfile();
  const user = userProfile?.data as User;

  // Use new wallet hook
  const {
    data: walletData,
    isLoading: walletLoading,
    refetch: refetchWallet,
  } = useWallet(user?.user_id?.toString());
  // Get wallet balance from API response
  const balance = walletData?.data?.available_balance || 0;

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
    setFormData(data);
    if (balance < Number(data.amount)) {
      Alert.alert(
        'Insufficient Balance',
        'You do not have enough balance for this withdrawal.',
      );
      return;
    }
    setShowConfirmation(true);
  };

  const confirmPayment = async () => {
    if (!formData || !biller) return;

    try {
      await payBillMutation.mutateAsync({
        // billerId: biller.id,
        service_provider: formData.service_provider,
        meter_number: formData.meter_number,
        amount: Number(formData.amount),
        beneficiary_name: formData.beneficiary_name || 'BGS',
      });

      Alert.alert(
        'Payment Successful',
        `Your ${biller.name} bill payment of ZMW ${formData.amount} has been processed.`,
        [
          {
            text: 'OK',
            onPress: () => {
              reset();
              setShowConfirmation(false);
              router.back();
            },
          },
        ],
      );
    } catch {
      Alert.alert('Payment Failed', 'Please try again.');
      setShowConfirmation(false);
    }
  };

  if (billersLoading) {
    return (
      <SafeAreaView>
        <Spinner />
      </SafeAreaView>
    );
  }

  if (!biller) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text style={{ fontSize: 18, color: colors.gray[600] }}>
            Biller not found
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (showConfirmation && formData) {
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
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity
              onPress={() => setShowConfirmation(false)}
              style={{ marginRight: 16 }}
            >
              <ArrowLeft size={24} color={colors.gray[600]} />
            </TouchableOpacity>
            <Text
              style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: colors.gray[900],
              }}
            >
              Confirm Payment
            </Text>
          </View>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
          <Card style={{ marginBottom: 20 }}>
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <Image
                source={{ uri: biller.logo }}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 12,
                  marginBottom: 12,
                }}
                resizeMode="cover"
              />
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: '600',
                  color: colors.gray[900],
                  marginBottom: 4,
                }}
              >
                {biller.name}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.gray[500],
                }}
              >
                {biller.category}
              </Text>
            </View>

            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: colors.gray[200],
                paddingTop: 20,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <Text style={{ fontSize: 16, color: colors.gray[600] }}>
                  Account Number:
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: colors.gray[900],
                  }}
                >
                  {formData.meter_number}
                </Text>
              </View>
              {formData.beneficiary_name && (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginBottom: 12,
                  }}
                >
                  <Text style={{ fontSize: 16, color: colors.gray[600] }}>
                    Customer Name:
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '500',
                      color: colors.gray[900],
                    }}
                  >
                    {formData.beneficiary_name}
                  </Text>
                </View>
              )}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginBottom: 20,
                }}
              >
                <Text style={{ fontSize: 16, color: colors.gray[600] }}>
                  Amount:
                </Text>
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: 'bold',
                    color: primary[500],
                  }}
                >
                  ZMW {formData.amount}
                </Text>
              </View>
            </View>
          </Card>

          <View
            style={{
              backgroundColor: colors.warning[50],
              padding: 16,
              borderRadius: 8,
              marginBottom: 20,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <Info size={20} color={colors.warning[600]} />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '500',
                  color: colors.warning[600],
                  marginLeft: 8,
                }}
              >
                Important Notice
              </Text>
            </View>
            <Text style={{ fontSize: 14, color: colors.warning[700] }}>
              Please verify all details before confirming. This payment cannot
              be reversed once processed.
            </Text>
          </View>

          <View className="gap-2 flex flex-col">
            <Button
              onPress={confirmPayment}
              isLoading={payBillMutation.isPending}
            >
              Confirm Payment
            </Button>
            <Button
              variant="outline"
              onPress={() => setShowConfirmation(false)}
            >
              Cancel
            </Button>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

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
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ marginRight: 16 }}
          >
            <ArrowLeft size={24} color={colors.gray[600]} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: colors.gray[900],
              }}
            >
              Pay {biller.name}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.gray[600],
                marginTop: 4,
              }}
            >
              {biller.category}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Biller Info */}
        <Card style={{ marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              source={{ uri: biller.logo }}
              style={{
                width: 60,
                height: 60,
                borderRadius: 8,
                marginRight: 16,
              }}
              resizeMode="cover"
            />
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '600',
                  color: colors.gray[900],
                  marginBottom: 4,
                }}
              >
                {biller.name}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.gray[500],
                }}
              >
                {biller.category} • {biller.description}
              </Text>
            </View>
          </View>
        </Card>

        {/* Payment Form */}
        <Card>
          <Text
            style={{
              fontSize: 18,
              fontWeight: '600',
              color: colors.gray[900],
              marginBottom: 20,
            }}
          >
            Payment Details
          </Text>

          <Controller
            control={control}
            name="meter_number"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Account Number"
                placeholder="Enter your account number"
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
                label="Customer Name"
                placeholder="Enter customer name"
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

          <Button onPress={handleSubmit(onSubmit)}>Continue</Button>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
