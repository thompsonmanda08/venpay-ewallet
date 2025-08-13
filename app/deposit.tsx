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
import { useForm, Controller, set } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { colors } from '@/constants/colors';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useDepositMoney } from '@/services/transaction-services';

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

const cardDetailsSchema = z.object({
  cardNumber: z.string().min(16, 'Card number must be 16 digits'),
  expiryDate: z.string().min(5, 'Expiry date is required'),
  cvv: z.string().min(3, 'CVV must be 3 digits'),
  cardholderName: z.string().min(1, 'Cardholder name is required'),
});

const bankDetailsSchema = z.object({
  bankName: z.string().min(1, 'Bank name is required'),
  accountNumber: z.string().min(1, 'Account number is required'),
});

const mobileDetailsSchema = z.object({
  // provider: z.string().min(1, 'Provider is required'),
  phoneNumber: z.string().min(10, 'Phone number is required'),
});

const agentDetailsSchema = z.object({
  agentCode: z.string().min(1, 'Agent code is required'),
  agentLocation: z.string().min(1, 'Agent location is required'),
});

type DepositFormData = z.infer<typeof depositSchema>;
type CardDetailsData = z.infer<typeof cardDetailsSchema>;
type BankDetailsData = z.infer<typeof bankDetailsSchema>;
type MobileDetailsData = z.infer<typeof mobileDetailsSchema>;
type AgentDetailsData = z.infer<typeof agentDetailsSchema>;

type DepositMethod = 'card' | 'bank' | 'mobile' | 'agent';
type DepositStep = 'method' | 'amount' | 'details' | 'confirmation';

const depositMethods = [
  // {
  //   id: 'card' as DepositMethod,
  //   title: 'Debit/Credit Card',
  //   description: 'Instant deposit using your card',
  //   icon: CreditCard,
  //   color: colors.primary,
  //   fee: 'ZMW 0.00',
  //   processingTime: 'Instant',
  // },
  // {
  //   id: 'bank' as DepositMethod,
  //   title: 'Bank Transfer',
  //   description: 'Transfer from your bank account',
  //   icon: Building2,
  //   color: colors.success,
  //   fee: 'ZMW 5.00',
  //   processingTime: '12-24 hours',
  // },
  {
    id: 'mobile' as DepositMethod,
    title: 'Mobile Money',
    description: 'MTN, Airtel, or Zamtel Money',
    icon: Smartphone,
    color: colors.warning,
    // fee: 'ZMW 2.00',
    processingTime: 'Within seconds',
  },
  // {
  //   id: 'agent' as DepositMethod,
  //   title: 'ZamPost Agent',
  //   description: 'Deposit cash at ZamPost agents',
  //   icon: MapPin,
  //   color: colors.secondary,
  //   fee: 'ZMW 3.00',
  //   processingTime: 'Instant',
  // },
];

export default function DepositScreen() {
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
  } = useForm<DepositFormData>({
    resolver: zodResolver(depositSchema),
    defaultValues: {
      amount: '',
      reference: '',
    },
  });

  const {
    control: cardControl,
    handleSubmit: handleCardSubmit,
    formState: { errors: cardErrors },
  } = useForm<CardDetailsData>({
    resolver: zodResolver(cardDetailsSchema),
  });

  const {
    control: bankControl,
    handleSubmit: handleBankSubmit,
    formState: { errors: bankErrors },
  } = useForm<BankDetailsData>({
    resolver: zodResolver(bankDetailsSchema),
  });

  const {
    control: mobileControl,
    handleSubmit: handleMobileSubmit,
    formState: { errors: mobileErrors },
  } = useForm<MobileDetailsData>({
    resolver: zodResolver(mobileDetailsSchema),
  });

  const {
    control: agentControl,
    handleSubmit: handleAgentSubmit,
    formState: { errors: agentErrors },
  } = useForm<AgentDetailsData>({
    resolver: zodResolver(agentDetailsSchema),
  });

  const selectedMethodData = depositMethods.find(
    (m) => m.id === selectedMethod,
  );

  const handleMethodSelect = (method: DepositMethod) => {
    setSelectedMethod(method);
    setCurrentStep('details');
  };

  const handleAmountNext = (data: DepositFormData) => {
    setDepositData(data);
    setCurrentStep('method');
  };

  const handleDetailsSubmit = (data: any) => {
    setDepositData((prev) => ({ ...prev, ...data }));
    setCurrentStep('confirmation');
  };

  function handleDepositSimulation() {
    console.log('Simulating deposit...');
    setTimeout(() => {
      setIsProcessing(false);
      Alert.alert(
        'Deposit Initiated',
        `Your deposit of ZMW ${depositData?.amount} via ${selectedMethodData?.title} has been initiated. You will receive a confirmation shortly.`,
        [
          {
            text: 'OK',
            onPress: () => {
              resetAmount();
              setSelectedMethod(null);
              setDepositData(null);
              setCurrentStep('method');
              router.back();
            },
          },
        ],
      );
    }, 2000);
  }

  const handleConfirmDeposit = async () => {
    if (!depositData || !selectedMethod) return;

    setIsProcessing(true);
    console.log('Processing deposit...', depositData, selectedMethod);

    try {
      switch (selectedMethod) {
        case 'card':
          console.log('Processing card deposit...');
          handleDepositSimulation();
          break;
        case 'bank':
          console.log('Processing bank deposit...');
          handleDepositSimulation();
          break;
        case 'mobile':
          console.log('Processing mobile deposit...');

          setIsProcessing(true);

          await depositMutation.mutateAsync({
            phone: String(depositData?.phoneNumber),
            amount: Number(depositData.amount),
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
            'Deposit Successful',
            `Your withdrawal of ZMW ${depositData.amount} has been initiated. You will receive an SMS shortly.`,
            [
              {
                text: 'OK',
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

          // setTimeout(() => {
          //   setIsProcessing(false);
          //   Alert.alert(
          //     'Deposit Initiated',
          //     `Your deposit of ZMW ${depositData?.amount} via ${selectedMethodData?.title} has been initiated. You will receive a PIN prompt shortly.`,
          //     [
          //       {
          //         text: 'OK',
          //         onPress: () => {
          //           resetAmount();
          //           setSelectedMethod(null);
          //           setDepositData(null);
          //           setCurrentStep('method');
          //           router.back();
          //         },
          //       },
          //       {
          //         text: 'Cancel',
          //         style: 'cancel',
          //       },
          //     ],
          //   );
          // }, 2000);
          break;
        case 'agent':
          console.log('Processing agent deposit...');
          handleDepositSimulation();
          break;
        default:
          console.log('Processing deposit...');
          handleDepositSimulation();
      }
    } catch (error: Error | any) {
      console.error('Error processing deposit:', error);

      return;
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBack = () => {
    setIsProcessing(false);
    switch (currentStep) {
      case 'method':
        setCurrentStep('amount');
        break;
      case 'details':
        setCurrentStep('method');
        break;
      case 'confirmation':
        setCurrentStep('details');
        break;
      default:
        router.back();
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'amount':
        return 'Enter Amount';
      case 'method':
        return 'Select Method';
      case 'details':
        return 'Payment Details';
      case 'confirmation':
        return 'Confirm Deposit';
      default:
        return 'Deposit Money';
    }
  };

  const renderStepIndicator = () => {
    const steps = ['amount', 'method', 'details', 'confirmation'];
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
                borderRadius: 20,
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
                  // borderRadius: 20,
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
                : 'Add money to your wallet'}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {renderStepIndicator()}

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

            <Controller
              control={amountControl}
              name="reference"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Reference (Optional)"
                  placeholder="Add a note for this deposit"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={amountErrors.reference?.message}
                />
              )}
            />

            {/* Quick Amount Buttons */}
            <Text
              style={{
                fontSize: 16,
                fontWeight: '500',
                color: colors.gray[700],
                marginBottom: 12,
              }}
            >
              Quick Amounts
            </Text>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
                marginBottom: 20,
              }}
            >
              {[50, 100, 200, 500, 1000].map((amount) => (
                <TouchableOpacity
                  key={amount}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: colors.primary[100],
                    backgroundColor: colors.primary[50],
                  }}
                  onPress={() => {
                    setAmountValue('amount', amount.toString());
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '500',
                      color: colors.primary[600],
                    }}
                  >
                    {amount}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button onPress={handleAmountSubmit(handleAmountNext)}>
              Continue
            </Button>
          </Card>
        )}

        {currentStep === 'method' && (
          <Card>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '600',
                color: colors.gray[900],
                marginBottom: 16,
              }}
            >
              Select Deposit Method
            </Text>

            {depositMethods.map((method) => {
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
                      {/* <Text style={{ fontSize: 12, color: colors.gray[400] }}>
                        Fee: {method.fee}
                      </Text> */}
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
        )}

        {currentStep === 'details' && selectedMethod && (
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

            {selectedMethod === 'card' && (
              <>
                <Controller
                  control={cardControl}
                  name="cardNumber"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Card Number"
                      placeholder="1234 5678 9012 3456"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={cardErrors.cardNumber?.message}
                      keyboardType="numeric"
                      maxLength={16}
                    />
                  )}
                />
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Controller
                      control={cardControl}
                      name="expiryDate"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                          label="Expiry Date"
                          placeholder="MM/YY"
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          error={cardErrors.expiryDate?.message}
                          maxLength={5}
                        />
                      )}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Controller
                      control={cardControl}
                      name="cvv"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                          label="CVV"
                          placeholder="123"
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          error={cardErrors.cvv?.message}
                          keyboardType="numeric"
                          maxLength={3}
                          secureTextEntry
                        />
                      )}
                    />
                  </View>
                </View>
                <Controller
                  control={cardControl}
                  name="cardholderName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Cardholder Name"
                      placeholder="John Doe"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={cardErrors.cardholderName?.message}
                    />
                  )}
                />

                <Button onPress={handleCardSubmit(handleDetailsSubmit)}>
                  Continue
                </Button>
              </>
            )}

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

                <Button onPress={handleBankSubmit(handleDetailsSubmit)}>
                  Continue
                </Button>
              </>
            )}

            {selectedMethod === 'mobile' && (
              <>
                {/* <Controller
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
                /> */}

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
                <View
                  style={{
                    backgroundColor: colors.primary[50],
                    padding: 16,
                    borderRadius: 8,
                    marginBottom: 20,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      color: colors.primary[700],
                      fontWeight: '500',
                      marginBottom: 8,
                    }}
                  >
                    📍 How to find ZamPost Agents:
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: colors.primary[600],
                      lineHeight: 20,
                    }}
                  >
                    • Visit any ZamPost office{'\n'}• Look for authorized
                    ZamPost agents in your area{'\n'}• Agent code is displayed
                    at the agent location{'\n'}• Bring cash and your phone for
                    verification
                  </Text>
                </View>

                <Button onPress={handleAgentSubmit(handleDetailsSubmit)}>
                  Continue
                </Button>
              </>
            )}
          </Card>
        )}

        {currentStep === 'confirmation' &&
          depositData &&
          selectedMethodData && (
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
                  Confirm Deposit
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
                    {selectedMethodData.title}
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
                    ZMW {depositData.amount}
                  </Text>
                </View>

                {depositData.reference && (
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
                      {depositData.reference}
                    </Text>
                  </View>
                )}

                {/* <View style={{ marginBottom: 16 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      color: colors.gray[600],
                      marginBottom: 4,
                    }}
                  >
                    Processing Fee:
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
                        Number(depositData.amount) +
                        parseFloat(selectedMethodData.fee.replace('ZMW ', ''))
                      ).toFixed(2)}
                    </Text>
                  </View>
                </View> */}
              </Card>

              <View className="flex flex-col gap-4">
                <Button isLoading={isProcessing} onPress={handleConfirmDeposit}>
                  Confirm Deposit
                </Button>
                <Button variant="outline" onPress={handleBack}>
                  Back to Details
                </Button>
              </View>
            </>
          )}
      </ScrollView>
    </SafeAreaView>
  );
}
