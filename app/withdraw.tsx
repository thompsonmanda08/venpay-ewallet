import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ArrowLeft,
  CreditCard,
  Building2,
  Smartphone,
  MapPin,
  ChevronRight,
} from 'lucide-react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useWalletStore } from '@/stores/walletStore';
import { colors, primary } from '@/constants/colors';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useUserProfile, useWallet } from '@/services/account-services';
import { User } from '@/types';
import { useWithdrawMoney } from '@/services/transaction-services';
import { PINModal } from '@/components/WithdrawMoneyPIN';
import { MAX_PIN_LENGTH } from '@/constants';

const withdrawSchema = z.object({
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Amount must be greater than 0',
    ),
  // pin: z.string().min(4, 'PIN must be 4 digits').max(4, 'PIN must be 4 digits'),
  // reference: z.string().optional(),
});

// const bankDetailsSchema = z.object({
//   bankName: z.string().min(1, 'Bank name is required'),
//   accountNumber: z.string().min(1, 'Account number is required'),
//   accountHolderName: z.string().min(1, 'Account holder name is required'),
// });

const mobileDetailsSchema = z.object({
  provider: z.string().min(1, 'Provider is required'),
  phoneNumber: z.string().min(10, 'Phone number is required'),
  recipientName: z.string().min(1, 'Recipient name is required'),
});

const agentDetailsSchema = z.object({
  agentCode: z.string().min(1, 'Agent code is required'),
  agentLocation: z.string().min(1, 'Agent location is required'),
  recipientName: z.string().min(1, 'Recipient name is required'),
  recipientPhone: z.string().min(10, 'Recipient phone is required'),
});

type WithdrawFormData = z.infer<typeof withdrawSchema>;
// type BankDetailsData = z.infer<typeof bankDetailsSchema>;
type MobileDetailsData = z.infer<typeof mobileDetailsSchema>;
type AgentDetailsData = z.infer<typeof agentDetailsSchema>;

type WithdrawMethod = 'card' | 'bank' | 'mobile' | 'agent';
type WithdrawStep = 'method' | 'amount' | 'details' | 'confirmation';

const withdrawMethods = [
  {
    id: 'card' as WithdrawMethod,
    title: 'ATM Withdrawal',
    description: 'Withdraw from any ATM',
    icon: CreditCard,
    color: colors.primary,
    fee: 'ZMW 5.00',
    processingTime: 'Instant',
  },
  // {
  //   id: 'bank' as WithdrawMethod,
  //   title: 'Bank Transfer',
  //   description: 'Transfer to your bank account',
  //   icon: Building2,
  //   color: colors.success,
  //   fee: 'ZMW 10.00',
  //   processingTime: '1-3 business days',
  // },
  {
    id: 'mobile' as WithdrawMethod,
    title: 'Mobile Money',
    description: 'Send to MTN, Airtel, or Zamtel',
    icon: Smartphone,
    color: colors.warning,
    fee: 'ZMW 3.00',
    processingTime: 'Instant',
  },
  {
    id: 'agent' as WithdrawMethod,
    title: 'ZamPost Agent',
    description: 'Cash out at ZamPost agents',
    icon: MapPin,
    color: colors.secondary,
    fee: 'ZMW 2.00',
    processingTime: 'Instant',
  },
];

export default function WithdrawScreen() {
  const { data: userProfile } = useUserProfile();
  const user = userProfile?.data as User;
  const {
    data: walletData,
    isLoading: walletLoading,
    refetch: refetchWallet,
  } = useWallet(user?.user_id?.toString());
  // Get wallet balance from API response
  const balance = parseFloat(walletData?.data?.available_balance || 0);
  const walletId = walletData?.data?.wallet_id;

  const [currentStep, setCurrentStep] = useState<WithdrawStep>('amount');
  const [selectedMethod, setSelectedMethod] = useState<WithdrawMethod | null>(
    null,
  );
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
    handleSubmit: handleAmountSubmit,
    formState: { errors: amountErrors },
    reset: resetAmount,
    watch: watchAmount,
  } = useForm<WithdrawFormData>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: {
      amount: '',
      // pin: '',
      // reference: '',
    },
  });

  // const {
  //   control: bankControl,
  //   handleSubmit: handleBankSubmit,
  //   formState: { errors: bankErrors },
  // } = useForm<BankDetailsData>({
  //   resolver: zodResolver(bankDetailsSchema),
  // });

  // const {
  //   control: mobileControl,
  //   handleSubmit: handleMobileSubmit,
  //   formState: { errors: mobileErrors },
  // } = useForm<MobileDetailsData>({
  //   resolver: zodResolver(mobileDetailsSchema),
  // });

  // const {
  //   control: agentControl,
  //   handleSubmit: handleAgentSubmit,
  //   formState: { errors: agentErrors },
  // } = useForm<AgentDetailsData>({
  //   resolver: zodResolver(agentDetailsSchema),
  // });

  const watchedAmount = watchAmount('amount');
  const selectedMethodData = withdrawMethods.find(
    (m) => m.id === selectedMethod,
  );
  const withdrawalFee = selectedMethodData
    ? parseFloat(selectedMethodData.fee.replace('ZMW ', ''))
    : 0;
  const totalAmount = watchedAmount ? Number(watchedAmount) + withdrawalFee : 0;

  // const handleMethodSelect = (method: WithdrawMethod) => {
  //   setSelectedMethod(method);
  //   setCurrentStep('amount');
  // };

  const handleAmountNext = (data: WithdrawFormData) => {
    if (totalAmount > balance) {
      Alert.alert(
        'Insufficient Balance',
        'You do not have enough balance for this withdrawal.',
      );
      return;
    }

    console.log('WITHDRAWAL DATA:', data);

    setWithdrawData(data);
    setCurrentStep('confirmation');
    // if (selectedMethod === 'card') {
    //   setCurrentStep('confirmation');
    // } else {
    //   setCurrentStep('confirmation');
    // }
  };

  // const handleDetailsSubmit = () => {
  //   setCurrentStep('confirmation');
  // };

  const handleConfirmWithdrawal = async () => {
    console.log('Confirming withdrawal...');

    if (!withdrawData) return;

    console.log('Processing withdrawal...');
    setIsProcessing(true);

    await withdrawMoneyMutation.mutateAsync({
      walletId,
      amount: Number(withdrawData.amount),
    });

    // if (response.success) {
    // resetAmount();
    // setSelectedMethod(null);
    // setWithdrawData(null);
    // setCurrentStep('method');
    // refetchWallet();
    // router.back();
    // }

    Alert.alert(
      'Withdraw Successful',
      `Your withdrawal of ZMW ${withdrawData.amount} has been initiated. You will receive an SMS shortly.`,
      [
        {
          text: 'OK',
          onPress: () => {
            resetAmount();
            setSelectedMethod(null);
            setWithdrawData(null);
            setCurrentStep('method');
            refetchWallet();
            router.back();
          },
        },
      ],
    );

    // Simulate API call
    // setTimeout(() => {
    //   setIsProcessing(false);
    //   Alert.alert(
    //     'Withdrawal Initiated',
    //     `Your withdrawal of ZMW ${withdrawData.amount} via ${selectedMethodData?.title} has been initiated. You will receive a confirmation shortly.`,
    //     [
    //       {
    //         text: 'OK',
    //         onPress: () => {
    //           resetAmount();
    //           setSelectedMethod(null);
    //           setWithdrawData(null);
    //           setCurrentStep('method');
    //           router.back();
    //         },
    //       },
    //     ],
    //   );
    // }, 2000);
  };

  const handleBack = () => {
    switch (currentStep) {
      // case 'amount':
      //   setCurrentStep('method');
      //   break;
      // case 'details':
      //   setCurrentStep('amount');
      //   break;
      // case 'confirmation':
      //   if (selectedMethod === 'card') {
      //     setCurrentStep('amount');
      //   } else {
      //     setCurrentStep('details');
      //   }
      //   break;
      default:
        router.back();
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'method':
        return 'Select Method';
      case 'amount':
        return 'Enter Amount';
      case 'details':
        return 'Withdrawal Details';
      case 'confirmation':
        return 'Confirm Withdrawal';
      default:
        return 'Withdraw Money';
    }
  };

  const renderStepIndicator = () => {
    const steps =
      selectedMethod === 'card'
        ? ['method', 'amount', 'confirmation']
        : ['method', 'amount', 'details', 'confirmation'];
    const currentIndex = steps.indexOf(currentStep);

    return (
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          marginBottom: 20,
        }}
      >
        {steps.map((step, index) => (
          <View
            key={step}
            style={{ flexDirection: 'row', alignItems: 'center' }}
          >
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor:
                  index <= currentIndex ? colors.primary : colors.gray[200],
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: 'bold',
                  color:
                    index <= currentIndex ? colors.white : colors.gray[500],
                }}
              >
                {index + 1}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View
                style={{
                  width: 40,
                  height: 2,
                  backgroundColor:
                    index < currentIndex ? colors.primary : colors.gray[200],
                  marginHorizontal: 8,
                }}
              />
            )}
          </View>
        ))}
      </View>
    );
  };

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
          <TouchableOpacity onPress={handleBack} style={{ marginRight: 16 }}>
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
              {getStepTitle()}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.gray[600],
                marginTop: 4,
              }}
            >
              {selectedMethodData
                ? selectedMethodData.title
                : `Available: ZMW ${balance}`}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* {renderStepIndicator()} */}

        {/* {currentStep === 'method' && (
          <Card>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '600',
                color: colors.gray[900],
                marginBottom: 16,
              }}
            >
              Select Withdrawal Method
            </Text>

            {withdrawMethods.map((method) => {
              const IconComponent = method.icon;

              return (
                <TouchableOpacity
                  key={method.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 16,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: colors.gray[200],
                    backgroundColor: colors.white,
                    marginBottom: 12,
                  }}
                  onPress={() => handleMethodSelect(method.id)}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: method.color,
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginRight: 16,
                    }}
                  >
                    <IconComponent size={24} color={colors.white} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: colors.gray[900],
                        marginBottom: 2,
                      }}
                    >
                      {method.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        color: colors.gray[500],
                        marginBottom: 4,
                      }}
                    >
                      {method.description}
                    </Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Text style={{ fontSize: 12, color: colors.gray[400] }}>
                        Fee: {method.fee}
                      </Text>
                      <Text style={{ fontSize: 12, color: colors.gray[400] }}>
                        {method.processingTime}
                      </Text>
                    </View>
                  </View>
                  <ChevronRight size={20} color={colors.gray[400]} />
                </TouchableOpacity>
              );
            })}
          </Card>
        )} */}

        {currentStep === 'amount' && (
          <Card>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '600',
                color: colors.gray[900],
                marginBottom: 20,
              }}
            >
              Enter Amount
            </Text>

            <Controller
              control={amountControl}
              name="amount"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Amount (ZMW)"
                  placeholder="0.00"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={amountErrors.amount?.message}
                  keyboardType="numeric"
                />
              )}
            />

            {/* <Controller
              control={amountControl}
              name="pin"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Transaction PIN"
                  placeholder="Enter your 4-digit PIN"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={amountErrors.pin?.message}
                  keyboardType="numeric"
                  secureTextEntry
                  maxLength={4}
                />
              )}
            /> */}

            {/* <Controller
              control={amountControl}
              name="reference"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Reference (Optional)"
                  placeholder="Add a note for this withdrawal"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={amountErrors.reference?.message}
                />
              )}
            /> */}

            {/* Fee Information */}
            {/* {selectedMethodData && watchedAmount && (
              <View
                style={{
                  backgroundColor: colors.gray[50],
                  padding: 16,
                  borderRadius: 8,
                  marginBottom: 20,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontSize: 14, color: colors.gray[600] }}>
                    Withdrawal Amount:
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '500',
                      color: colors.gray[900],
                    }}
                  >
                    ZMW {watchedAmount}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontSize: 14, color: colors.gray[600] }}>
                    Transaction Fee:
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '500',
                      color: colors.gray[900],
                    }}
                  >
                    {selectedMethodData.fee}
                  </Text>
                </View>
                <View
                  style={{
                    borderTopWidth: 1,
                    borderTopColor: colors.gray[200],
                    paddingTop: 8,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: colors.gray[900],
                      }}
                    >
                      Total:
                    </Text>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: 'bold',
                        color: colors.primary,
                      }}
                    >
                      ZMW {totalAmount.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            )} */}

            <Button onPress={handleAmountSubmit(handleAmountNext)}>
              Continue
            </Button>
          </Card>
        )}

        {/* {currentStep === 'details' && selectedMethod && (
          <Card>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '600',
                color: colors.gray[900],
                marginBottom: 20,
              }}
            >
              {selectedMethodData?.title} Details
            </Text>

            {selectedMethod === 'bank' && (
              <>
                <Controller
                  control={bankControl}
                  name="bankName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Bank Name"
                      placeholder="Select your bank"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={bankErrors.bankName?.message}
                    />
                  )}
                />
                <Controller
                  control={bankControl}
                  name="accountNumber"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Account Number"
                      placeholder="Enter your account number"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={bankErrors.accountNumber?.message}
                      keyboardType="numeric"
                    />
                  )}
                />
                <Controller
                  control={bankControl}
                  name="accountHolderName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Account Holder Name"
                      placeholder="Enter account holder name"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={bankErrors.accountHolderName?.message}
                    />
                  )}
                />
                <Button onPress={handleBankSubmit(handleDetailsSubmit)}>
                  Continue
                </Button>
              </>
            )}

            {selectedMethod === 'mobile' && (
              <>
                <Controller
                  control={mobileControl}
                  name="provider"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Mobile Money Provider"
                      placeholder="MTN, Airtel, or Zamtel"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={mobileErrors.provider?.message}
                    />
                  )}
                />
                <Controller
                  control={mobileControl}
                  name="phoneNumber"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Phone Number"
                      placeholder="0971234567"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={mobileErrors.phoneNumber?.message}
                      keyboardType="phone-pad"
                    />
                  )}
                />
                <Controller
                  control={mobileControl}
                  name="recipientName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Recipient Name"
                      placeholder="Enter recipient name"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={mobileErrors.recipientName?.message}
                    />
                  )}
                />
                <Button onPress={handleMobileSubmit(handleDetailsSubmit)}>
                  Continue
                </Button>
              </>
            )}

            {selectedMethod === 'agent' && (
              <>
                <Controller
                  control={agentControl}
                  name="agentCode"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Agent Code"
                      placeholder="Enter ZamPost agent code"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={agentErrors.agentCode?.message}
                    />
                  )}
                />
                <Controller
                  control={agentControl}
                  name="agentLocation"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Agent Location"
                      placeholder="Agent location or address"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={agentErrors.agentLocation?.message}
                    />
                  )}
                />
                <Controller
                  control={agentControl}
                  name="recipientName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Recipient Name"
                      placeholder="Enter recipient name"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={agentErrors.recipientName?.message}
                    />
                  )}
                />
                <Controller
                  control={agentControl}
                  name="recipientPhone"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Recipient Phone"
                      placeholder="0971234567"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={agentErrors.recipientPhone?.message}
                      keyboardType="phone-pad"
                    />
                  )}
                />
                <View
                  style={{
                    backgroundColor: colors.secondary[50],
                    padding: 16,
                    borderRadius: 8,
                    marginBottom: 20,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      color: colors.secondary[700],
                      fontWeight: '500',
                      marginBottom: 8,
                    }}
                  >
                    💰 ZamPost Agent Withdrawal:
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: colors.secondary[600],
                      lineHeight: 20,
                    }}
                  >
                    • Visit the specified ZamPost agent{'\n'}• Provide agent
                    code and recipient details{'\n'}• Recipient must bring valid
                    ID{'\n'}• Cash will be given to the recipient
                  </Text>
                </View>
                <Button onPress={handleAgentSubmit(handleDetailsSubmit)}>
                  Continue
                </Button>
              </>
            )}
          </Card>
        )} */}

        {currentStep === 'confirmation' && withdrawData && (
          <>
            <Card style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '600',
                  color: colors.gray[900],
                  marginBottom: 20,
                }}
              >
                Confirm Withdrawal
              </Text>

              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[600],
                    marginBottom: 4,
                  }}
                >
                  Method:
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: colors.gray[900],
                  }}
                >
                  {selectedMethodData?.title || 'Withdrawal'}
                </Text>
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[600],
                    marginBottom: 4,
                  }}
                >
                  Amount:
                </Text>
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: 'bold',
                    color: colors.primary,
                  }}
                >
                  ZMW {withdrawData.amount}
                </Text>
              </View>

              {/* {withdrawData.reference && (
                <View style={{ marginBottom: 16 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      color: colors.gray[600],
                      marginBottom: 4,
                    }}
                  >
                    Reference:
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '500',
                      color: colors.gray[900],
                    }}
                  >
                    {withdrawData.reference}
                  </Text>
                </View>
              )} */}

              {/* <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[600],
                    marginBottom: 4,
                  }}
                >
                  Transaction Fee:
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: colors.gray[900],
                  }}
                >
                  {selectedMethodData.fee}
                </Text>
              </View> */}

              {/* <View
                style={{
                  borderTopWidth: 1,
                  borderTopColor: colors.gray[200],
                  paddingTop: 16,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: colors.gray[900],
                    }}
                  >
                    Total:
                  </Text>
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: 'bold',
                      color: colors.primary,
                    }}
                  >
                    ZMW{' '}
                    {(
                      Number(withdrawData.amount) +
                      parseFloat(selectedMethodData.fee.replace('ZMW ', ''))
                    ).toFixed(2)}
                  </Text>
                </View>
              </View> */}
            </Card>

            <Button
              // onPress={handleConfirmWithdrawal}
              onPress={() => {
                updateConfirmPIN({ enterPIN: true });
              }}
              isLoading={isProcessing}
              style={{ marginBottom: 12 }}
            >
              Confirm Withdrawal
            </Button>
            <Button
              variant="outline"
              onPress={() =>
                setCurrentStep(selectedMethod === 'card' ? 'amount' : 'details')
              }
            >
              Back to Details
            </Button>
          </>
        )}
      </ScrollView>
      <PINModal
        visible={confirmPIN.enterPIN}
        updateConfirmPIN={updateConfirmPIN}
        onClose={() => {
          updateConfirmPIN({ enterPIN: false });

          console.log(
            'CLOSING MODAL====>',
            confirmPIN.pin.length,
            MAX_PIN_LENGTH,
          );

          // JUST RUN IT
          if (confirmPIN.pin.length == MAX_PIN_LENGTH) {
            handleConfirmWithdrawal();
          }
        }}
      />
    </SafeAreaView>
  );
}
