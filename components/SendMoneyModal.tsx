import {
  Building2,
  Smartphone,
  User,
  WalletIcon,
  X,
} from 'lucide-react-native';
import React, { useState, useEffect } from 'react';
import {
  Text,
  View,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  Alert,
  Keyboard,
  Dimensions,
  StyleSheet,
} from 'react-native';

import { colors, primary } from '@/constants/colors';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { useSendMoney } from '@/services/transaction-services';
import {
  lookupUser,
  useUserProfile,
  useWallet,
} from '@/services/account-services';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserAvatar } from './UserAvatar';
import { Spinner } from './ui/spinner';
import { User as UserType } from '@/types';
import { MAX_PIN_LENGTH } from '@/constants';
import DialpadPin from './DialPadPin';
import DialpadKeypad from './DialPadKeypad';
import { useNavigation } from '@react-navigation/native';

const transferSchema = z.object({
  recipient: z.string().min(1, 'Recipient is required'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Amount must be greater than 0',
    ),
  // description: z.string().min(1, 'Description is required'),
});

type TransferFormData = z.infer<typeof transferSchema>;

interface CreateListModalProps {
  visible: boolean;
  onClose: () => void;
  initialValues?: any;
}

const { width, height } = Dimensions.get('window');

const dialPadContent = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'X'];

const dialPadSize = width * 0.2;
const dialPadTextSize = dialPadSize * 0.4;

const pinLength = MAX_PIN_LENGTH;
const pinContainerSize = width / 2;
const pinSize = pinContainerSize / pinLength;

export const SendMoneyForm: React.FC<CreateListModalProps> = ({
  visible,
  onClose,
  initialValues,
}) => {
  const [transferType, setTransferType] = useState<
    'wallet' | 'bank' | 'mobile'
  >('wallet');
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string>('');
  const [lookupTimer, setLookupTimer] = useState<NodeJS.Timeout | null>(null);

  const [confirmPIN, setConfirmPIN] = useState({
    pin: '',
    enterPIN: false,
    isConfirmed: false,
  });

  const updateConfirmPIN = (fields: Partial<typeof confirmPIN>) =>
    setConfirmPIN((prev) => ({ ...prev, ...fields }));

  const sendMoneyMutation = useSendMoney();

  const { data: userProfile } = useUserProfile();
  const user = userProfile?.data as UserType;

  const navigation = useNavigation();
  const [code, setCode] = useState<number[]>([]);

  // Use new wallet hook
  const {
    data: walletData,
    isLoading: walletLoading,
    refetch: refetchWallet,
  } = useWallet(user?.user_id?.toString());

  const walletId = walletData?.data?.wallet_id?.toString() || '';
  const balance = walletData?.data?.available_balance || 0;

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
      // description: '',
    },
  });

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (lookupTimer) {
        clearTimeout(lookupTimer);
      }
    };
  }, [lookupTimer]);

  // Phone lookup function
  const handlePhoneLookup = async (phone: string) => {
    if (!phone || phone.length < 10) {
      setLookupResult(null);
      setLookupError('');
      return;
    }

    setIsLookingUp(true);
    setLookupError('');

    try {
      const result = await lookupUser(phone);
      if (result.success && result.data) {
        setLookupResult(result.data);
        setLookupError('');
      } else {
        setLookupResult(null);
        setLookupError('User not found with this phone number');
      }
    } catch (error) {
      setLookupResult(null);
      setLookupError('Failed to lookup user. Please try again.');
    } finally {
      setIsLookingUp(false);
    }
  };

  const onSubmit = async (data: TransferFormData) => {
    // For wallet transfers, ensure user lookup was successful
    if (balance < Number(data.amount)) {
      Alert.alert(
        'Insufficient Balance',
        'You do not have enough balance for this transaction.',
      );
      return;
    }

    if (transferType === 'wallet' && !lookupResult) {
      Alert.alert(
        'Invalid Recipient',
        'Please enter a valid mobile number of a registered user.',
      );
      return;
    }

    if (!confirmPIN.enterPIN) {
      updateConfirmPIN({ enterPIN: true });
      return;
    }

    // if (confirmPIN.pin.length < 4) {
    //   Alert.alert('Invalid PIN', 'Please enter a valid PIN.');
    //   console.log('Invalid PIN', confirmPIN);

    //   setCode([]);
    //   setConfirmPIN({ pin: '', enterPIN: true, isConfirmed: false });
    //   return;
    // }

    // if (confirmPIN.pin !== user?.pin) {
    //   Alert.alert('Invalid PIN', 'Please enter a valid PIN.');
    //   return;
    // }

    console.log('Processing transfer...', confirmPIN);

    try {
      const response = await sendMoneyMutation.mutateAsync({
        fromWalletId: walletId,
        amount: Number(data.amount),
        // description: data.description,
        toUserId: transferType === 'wallet' ? lookupResult?.user_id : undefined,
      });

      // if (response.success) {
      //   reset();
      //   setLookupResult(null);
      //   setLookupError('');
      //   onClose();
      //   refetchWallet();
      // }

      Alert.alert(
        'Transfer Successful',
        `ZMW ${data.amount} has been sent to ${transferType === 'wallet' ? lookupResult?.first_name + ' ' + lookupResult?.last_name : data.recipient}`,
        [
          {
            text: 'OK',
            onPress: () => handleClose(),
          },
        ],
      );
    } catch {
      Alert.alert('Transfer Failed', 'Please try again.');
    }
  };

  const handleClose = () => {
    reset();
    setLookupResult(null);
    setLookupError('');
    refetchWallet();
    setCode([]);
    setConfirmPIN({ pin: '', enterPIN: false, isConfirmed: false });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        enabled
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 36} // Adjust as needed
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          {confirmPIN.enterPIN ? (
            <View className="flex-1 bg-foreground/5 dark:bg-dark-background/80 backdrop-blur-sm justify-end">
              <View
                style={{
                  // backgroundColor: colors.card,
                  // borderTopLeftRadius: 20,
                  // borderTopRightRadius: 20,
                  paddingBottom: Platform.OS === 'ios' ? 40 : 24,
                  maxHeight: '100%',
                }}
                className={
                  'w-full rounded-t-3xl absolute bottom-0 bg-card dark:bg-dark-card'
                }
              >
                <View className="py-6 relative border-b border-border dark:border-dark-border">
                  <Text className="text-lg font-semibold text-foreground dark:text-dark-foreground px-4 text-center">
                    Authorization
                  </Text>
                  <TouchableOpacity
                    className="absolute right-4 top-4 p-2"
                    onPress={() => handleClose()}
                  >
                    <X size={20} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.pinText}>Enter PIN</Text>
                  <Text style={styles.pinSubText}>
                    Enter your secure 5-digit PIN
                  </Text>
                  <DialpadPin
                    pinLength={pinLength}
                    pinSize={pinSize}
                    code={code}
                    dialPadContent={dialPadContent}
                  />

                  <DialpadKeypad
                    onComplete={(code) => {
                      // console.log('Code:', code);

                      updateConfirmPIN?.({
                        pin: code.join(''),
                        isConfirmed: true,
                        enterPIN: false,
                      });

                      // Trigger form submission directly with the completed code
                      const formData = {
                        recipient: control._formValues.recipient,
                        amount: control._formValues.amount,
                      };

                      // Call onSubmit directly with form data
                      setTimeout(() => {
                        onSubmit(formData);
                      }, 100); // Small delay to ensure state updates

                      // setTimeout(() => handleSubmit(onSubmit), 10);
                    }}
                    dialPadContent={dialPadContent}
                    pinLength={pinLength}
                    setCode={setCode}
                    code={code}
                    dialPadSize={dialPadSize}
                    dialPadTextSize={dialPadTextSize}
                    navigation={navigation}
                  />
                </View>
              </View>
            </View>
          ) : (
            <View className="flex-1 bg-foreground/5 dark:bg-dark-background/80 backdrop-blur-sm justify-end">
              <View
                style={{
                  // backgroundColor: colors.card,
                  // borderTopLeftRadius: 20,
                  // borderTopRightRadius: 20,
                  paddingBottom: Platform.OS === 'ios' ? 40 : 24,
                  maxHeight: '72%',
                }}
                className={
                  'w-full rounded-t-3xl absolute bottom-0 bg-card dark:bg-dark-card'
                }
              >
                <View className="py-6 relative border-b border-border dark:border-dark-border">
                  <Text className="text-lg font-semibold text-foreground dark:text-dark-foreground px-4 text-center">
                    Send Money
                  </Text>
                  <TouchableOpacity
                    className="absolute right-4 top-4 p-2"
                    onPress={onClose}
                  >
                    <X size={20} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView className="p-4">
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
                              ? primary[500]
                              : colors.gray[200],
                          backgroundColor:
                            transferType === 'wallet'
                              ? primary[50]
                              : colors.white,
                        }}
                        onPress={() => {
                          setTransferType('wallet');
                          setLookupResult(null);
                          setLookupError('');
                        }}
                      >
                        <WalletIcon
                          size={20}
                          color={
                            transferType === 'wallet'
                              ? primary[500]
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
                                ? primary[500]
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
                            transferType === 'mobile'
                              ? primary[500]
                              : colors.gray[200],
                          backgroundColor:
                            transferType === 'mobile'
                              ? primary[50]
                              : colors.white,
                        }}
                        onPress={() => {
                          setTransferType('mobile');
                          setLookupResult(null);
                          setLookupError('');
                        }}
                      >
                        <Smartphone
                          size={20}
                          color={
                            transferType === 'mobile'
                              ? primary[500]
                              : colors.gray[500]
                          }
                        />
                        <Text
                          style={{
                            marginLeft: 8,
                            fontSize: 14,
                            fontWeight: '500',
                            color:
                              transferType === 'mobile'
                                ? primary[500]
                                : colors.gray[700],
                          }}
                        >
                          MoMo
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
                              ? primary[500]
                              : colors.gray[200],
                          backgroundColor:
                            transferType === 'bank'
                              ? primary[50]
                              : colors.white,
                        }}
                        onPress={() => {
                          setTransferType('bank');
                          setLookupResult(null);
                          setLookupError('');
                        }}
                      >
                        <Building2
                          size={20}
                          color={
                            transferType === 'bank'
                              ? primary[500]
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
                                ? primary[500]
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
                        <View>
                          <Input
                            label={
                              transferType === 'wallet' ||
                              transferType === 'mobile'
                                ? 'Mobile Number'
                                : 'Account Number'
                            }
                            placeholder={
                              transferType === 'wallet' ||
                              transferType === 'mobile'
                                ? '+260 977 123 456'
                                : 'Enter account number'
                            }
                            value={value}
                            onChangeText={(text) => {
                              onChange(text);
                              if (
                                transferType === 'wallet' ||
                                transferType === 'mobile'
                              ) {
                                // Clear previous timer
                                if (lookupTimer) {
                                  clearTimeout(lookupTimer);
                                }
                                // Debounce phone lookup
                                const timer = setTimeout(() => {
                                  handlePhoneLookup(text);
                                }, 800);
                                setLookupTimer(timer as any);
                              }
                            }}
                            onBlur={onBlur}
                            error={errors.recipient?.message}
                            keyboardType={
                              transferType === 'wallet' ||
                              transferType === 'mobile'
                                ? 'phone-pad'
                                : 'default'
                            }
                            rightIcon={
                              (transferType === 'wallet' ||
                                transferType === 'mobile') &&
                              isLookingUp ? (
                                <Spinner size="small" />
                              ) : null
                            }
                          />

                          {/* Recipient Verification - Simple Display */}
                          {(transferType === 'wallet' ||
                            transferType === 'mobile') &&
                            lookupResult && (
                              <View
                                style={{
                                  backgroundColor: primary[50],
                                  borderRadius: 8,
                                  padding: 16,
                                  marginTop: 8,
                                  marginBottom: 16,
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  borderWidth: 1,
                                  borderColor: primary[200],
                                }}
                              >
                                <UserAvatar
                                  name={`${lookupResult.first_name} ${lookupResult.last_name}`}
                                  imageUrl={lookupResult.profile_image}
                                  size={48}
                                />
                                <View style={{ marginLeft: 16, flex: 1 }}>
                                  <Text
                                    style={{
                                      fontSize: 12,
                                      color: colors.gray[600],
                                      marginBottom: 2,
                                      textTransform: 'uppercase',
                                      letterSpacing: 0.5,
                                    }}
                                  >
                                    SENDING TO
                                  </Text>
                                  <Text
                                    style={{
                                      fontSize: 18,
                                      fontWeight: '700',
                                      color: colors.gray[900],
                                      marginBottom: 2,
                                    }}
                                  >
                                    {lookupResult.first_name}{' '}
                                    {lookupResult.last_name}
                                  </Text>
                                  <Text
                                    style={{
                                      fontSize: 14,
                                      color: colors.gray[600],
                                    }}
                                  >
                                    {lookupResult.phone}
                                  </Text>
                                </View>
                                <View
                                  style={{
                                    backgroundColor: colors.success,
                                    borderRadius: 20,
                                    paddingHorizontal: 12,
                                    paddingVertical: 6,
                                  }}
                                >
                                  <Text
                                    style={{
                                      fontSize: 12,
                                      color: colors.white,
                                      fontWeight: '600',
                                    }}
                                  >
                                    ✓ VERIFIED
                                  </Text>
                                </View>
                              </View>
                            )}

                          {/* Error State */}
                          {(transferType === 'wallet' ||
                            transferType === 'mobile') &&
                            lookupError &&
                            !isLookingUp && (
                              <View
                                style={{
                                  backgroundColor: colors.error + '10',
                                  borderRadius: 8,
                                  padding: 12,
                                  marginTop: 8,
                                  borderWidth: 1,
                                  borderColor: colors.error + '30',
                                }}
                              >
                                <Text
                                  style={{
                                    fontSize: 14,
                                    color: colors.error,
                                    textAlign: 'center',
                                    fontWeight: '500',
                                  }}
                                >
                                  ⚠️ {lookupError}
                                </Text>
                              </View>
                            )}
                        </View>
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

                    {/* <Controller
                    control={control}
                    name="description"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        label="Narration"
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
                  /> */}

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
                    {['John Mwanza', 'Mary Banda', 'Peter Phiri'].map(
                      (name, index) => (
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
                              backgroundColor: primary[100],
                              justifyContent: 'center',
                              alignItems: 'center',
                              marginRight: 12,
                            }}
                          >
                            <User size={20} color={primary[500]} />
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
                      ),
                    )}
                  </Card>
                </ScrollView>
              </View>
            </View>
          )}
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF0E6',
  },
  textContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
    position: 'relative',
  },
  pinText: {
    fontSize: 30,
    fontWeight: 'medium',
    color: '#5E454B',
    fontFamily: 'WorkSans_300Light',
  },
  pinSubText: {
    fontSize: 18,
    fontWeight: 'medium',
    color: '#5E454B',
    fontFamily: 'WorkSans_500Medium',
    marginVertical: 30,
  },
  dialPadContainer: {
    width: dialPadSize,
    height: dialPadSize,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 10,
    borderRadius: 50,
    borderColor: 'transparent',
  },
  dialPadText: {
    color: '#3F1D38',
    fontSize: dialPadTextSize,
    fontFamily: 'WorkSans_400Regular',
  },
});
