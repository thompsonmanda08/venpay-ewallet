import { zodResolver } from '@hookform/resolvers/zod';
import {
  Building2,
  CheckCircle2,
  Smartphone,
  User,
  WalletIcon,
  X,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { z } from 'zod';

import DialpadKeypad from '@/components/DialPadKeypad';
import DialpadPin from '@/components/DialPadPin';
import { UserAvatar } from '@/components/UserAvatar';
import { useTheme } from '@/components/providers/theme-provider';
import { AlertBox } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Eyebrow, Money } from '@/components/ui/typography';
import { MAX_PIN_LENGTH } from '@/constants';
import {
  lookupUser,
  useUserProfile,
  useWallet,
} from '@/services/account-services';
import { useSendMoney } from '@/services/transaction-services';
import { cn } from '@/lib/utils';
import { User as UserType } from '@/types';

const transferSchema = z.object({
  recipient: z.string().min(1, 'Recipient is required'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Amount must be greater than 0',
    ),
});

type TransferFormData = z.infer<typeof transferSchema>;

interface SendMoneyFormProps {
  visible: boolean;
  onClose: () => void;
  initialValues?: any;
}

const { width } = Dimensions.get('window');
const dialPadContent = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'X'];
const dialPadSize = Math.min(width * 0.2, 76);
const dialPadTextSize = dialPadSize * 0.42;
const pinLength = MAX_PIN_LENGTH;
const pinDotSize = 14;

const TRANSFER_TYPES = [
  { id: 'wallet' as const, label: 'Wallet', Icon: WalletIcon },
  { id: 'mobile' as const, label: 'MoMo', Icon: Smartphone },
  { id: 'bank' as const, label: 'Bank', Icon: Building2 },
];

const RECENT = ['John Mwanza', 'Mary Banda', 'Peter Phiri'];

export const SendMoneyForm: React.FC<SendMoneyFormProps> = ({
  visible,
  onClose,
}) => {
  const { palette } = useTheme();
  const [transferType, setTransferType] = useState<'wallet' | 'bank' | 'mobile'>(
    'wallet',
  );
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string>('');
  const [lookupTimer, setLookupTimer] = useState<NodeJS.Timeout | null>(null);
  const [code, setCode] = useState<number[]>([]);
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
  const { data: walletData, refetch: refetchWallet } = useWallet(
    user?.user_id?.toString(),
  );
  const walletId = walletData?.data?.wallet_id?.toString() || '';
  const balance = parseFloat(walletData?.data?.available_balance || '0');

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: { recipient: '', amount: '' },
  });

  const amount = watch('amount');

  useEffect(() => {
    return () => {
      if (lookupTimer) clearTimeout(lookupTimer);
    };
  }, [lookupTimer]);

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
        setLookupError('No VenPay user with this number');
      }
    } catch {
      setLookupResult(null);
      setLookupError('Lookup failed. Try again.');
    } finally {
      setIsLookingUp(false);
    }
  };

  const onSubmit = async (data: TransferFormData) => {
    if (balance < Number(data.amount)) {
      Alert.alert('Insufficient balance', 'You do not have enough funds.');
      return;
    }
    if (transferType === 'wallet' && !lookupResult) {
      Alert.alert('Invalid recipient', 'Enter a valid VenPay number.');
      return;
    }
    if (!confirmPIN.enterPIN) {
      updateConfirmPIN({ enterPIN: true });
      return;
    }
    try {
      await sendMoneyMutation.mutateAsync({
        fromWalletId: walletId,
        amount: Number(data.amount),
        toUserId:
          transferType === 'wallet' ? lookupResult?.user_id : undefined,
      });
      Alert.alert(
        'Transfer sent',
        `ZMW ${data.amount} sent to ${
          transferType === 'wallet'
            ? `${lookupResult?.first_name} ${lookupResult?.last_name}`
            : data.recipient
        }.`,
        [{ text: 'Done', onPress: handleClose }],
      );
    } catch {
      Alert.alert('Transfer failed', 'Please try again.');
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
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View
            className="flex-1 justify-end"
            style={{ backgroundColor: 'rgba(31, 22, 17, 0.45)' }}
          >
            {confirmPIN.enterPIN ? (
              <View
                className="rounded-t-[36px] border-t border-border bg-background dark:border-dark-border dark:bg-dark-background"
                style={{ paddingBottom: Platform.OS === 'ios' ? 40 : 24 }}
              >
                <View className="items-center pt-3">
                  <View className="h-1 w-12 rounded-full bg-hairline dark:bg-dark-hairline" />
                </View>

                <View className="px-6 pt-6">
                  <View className="flex-row items-start justify-between">
                    <View className="flex-1">
                      <Eyebrow>Authorisation</Eyebrow>
                      <Text
                        style={{
                          fontFamily: 'Fraunces_500Medium',
                          letterSpacing: -0.8,
                        }}
                        className="mt-1 text-3xl text-foreground dark:text-dark-foreground"
                      >
                        Enter your PIN.
                      </Text>
                      <Text className="mt-2 text-sm text-muted-foreground dark:text-dark-muted-foreground">
                        Authorise the transfer with your 5-digit PIN.
                      </Text>
                    </View>
                    <Pressable
                      onPress={handleClose}
                      className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
                    >
                      <X size={16} color={palette.foreground} />
                    </Pressable>
                  </View>
                </View>

                <View className="mt-8 items-center px-6">
                  <DialpadPin
                    pinLength={pinLength}
                    pinSize={pinDotSize}
                    code={code}
                    dialPadContent={dialPadContent}
                  />
                </View>

                <View className="mt-8 px-6 pb-2">
                  <DialpadKeypad
                    onComplete={(c) => {
                      updateConfirmPIN({
                        pin: c.join(''),
                        isConfirmed: true,
                        enterPIN: false,
                      });
                      const formData = {
                        recipient: control._formValues.recipient,
                        amount: control._formValues.amount,
                      };
                      setTimeout(() => onSubmit(formData), 100);
                    }}
                    dialPadContent={dialPadContent}
                    pinLength={pinLength}
                    setCode={setCode}
                    code={code}
                    dialPadSize={dialPadSize}
                    dialPadTextSize={dialPadTextSize}
                  />
                </View>
              </View>
            ) : (
              <View
                className="max-h-[88%] rounded-t-[36px] border-t border-border bg-background dark:border-dark-border dark:bg-dark-background"
                style={{ paddingBottom: Platform.OS === 'ios' ? 40 : 24 }}
              >
                <View className="items-center pt-3">
                  <View className="h-1 w-12 rounded-full bg-hairline dark:bg-dark-hairline" />
                </View>

                <View className="flex-row items-start justify-between px-6 pt-5">
                  <View className="flex-1">
                    <Eyebrow>Transfer</Eyebrow>
                    <Text
                      style={{
                        fontFamily: 'Fraunces_500Medium',
                        letterSpacing: -0.8,
                      }}
                      className="mt-1 text-3xl text-foreground dark:text-dark-foreground"
                    >
                      Send money.
                    </Text>
                  </View>
                  <Pressable
                    onPress={onClose}
                    className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
                  >
                    <X size={16} color={palette.foreground} />
                  </Pressable>
                </View>

                <ScrollView
                  contentContainerStyle={{ padding: 24, paddingTop: 20 }}
                  keyboardShouldPersistTaps="handled"
                >
                  <View className="mb-5 rounded-3xl border border-border bg-surface px-5 py-4 dark:border-dark-border dark:bg-dark-surface">
                    <Eyebrow>Available balance</Eyebrow>
                    <Money value={balance} size="md" className="mt-1" />
                  </View>

                  <Eyebrow className="mb-3">Transfer method</Eyebrow>
                  <View className="mb-5 flex-row gap-2">
                    {TRANSFER_TYPES.map(({ id, label, Icon }) => {
                      const active = transferType === id;
                      return (
                        <Pressable
                          key={id}
                          onPress={() => {
                            setTransferType(id);
                            setLookupResult(null);
                            setLookupError('');
                          }}
                          className={cn(
                            'flex-1 items-center justify-center rounded-2xl border px-3 py-4',
                            active
                              ? 'border-foreground bg-foreground dark:border-dark-foreground dark:bg-dark-foreground'
                              : 'border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated',
                          )}
                        >
                          <Icon
                            size={18}
                            color={active ? palette.background : palette.foreground}
                          />
                          <Text
                            style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                            className={cn(
                              'mt-1.5 text-xs',
                              active
                                ? 'text-background dark:text-dark-background'
                                : 'text-foreground/80 dark:text-dark-foreground/80',
                            )}
                          >
                            {label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Controller
                    control={control}
                    name="recipient"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <View>
                        <Input
                          label={
                            transferType === 'bank'
                              ? 'Account number'
                              : 'Mobile number'
                          }
                          placeholder={
                            transferType === 'bank'
                              ? 'Enter account number'
                              : '+260 977 123 456'
                          }
                          value={value}
                          onChangeText={(text) => {
                            onChange(text);
                            if (
                              transferType === 'wallet' ||
                              transferType === 'mobile'
                            ) {
                              if (lookupTimer) clearTimeout(lookupTimer);
                              const timer = setTimeout(
                                () => handlePhoneLookup(text),
                                800,
                              );
                              setLookupTimer(timer as any);
                            }
                          }}
                          onBlur={onBlur}
                          error={errors.recipient?.message}
                          keyboardType={
                            transferType === 'bank' ? 'default' : 'phone-pad'
                          }
                          rightIcon={
                            (transferType === 'wallet' ||
                              transferType === 'mobile') &&
                            isLookingUp ? (
                              <Spinner size="small" tone="muted" />
                            ) : null
                          }
                        />

                        {(transferType === 'wallet' ||
                          transferType === 'mobile') &&
                          lookupResult && (
                            <View className="mb-4 flex-row items-center rounded-2xl border border-jade-200 bg-jade-50 p-3 dark:border-jade-800 dark:bg-jade-900/30">
                              <UserAvatar
                                name={`${lookupResult.first_name} ${lookupResult.last_name}`}
                                imageUrl={lookupResult.profile_image}
                                size={44}
                              />
                              <View className="ml-3 flex-1">
                                <Eyebrow>Sending to</Eyebrow>
                                <Text
                                  style={{
                                    fontFamily: 'PlusJakartaSans_600SemiBold',
                                  }}
                                  className="mt-0.5 text-base text-foreground dark:text-dark-foreground"
                                >
                                  {lookupResult.first_name}{' '}
                                  {lookupResult.last_name}
                                </Text>
                                <Text
                                  style={{
                                    fontFamily: 'JetBrainsMono_400Regular',
                                  }}
                                  className="text-xs text-muted-foreground dark:text-dark-muted-foreground"
                                >
                                  {lookupResult.phone}
                                </Text>
                              </View>
                              <View className="flex-row items-center">
                                <CheckCircle2
                                  size={16}
                                  color={palette.success}
                                />
                              </View>
                            </View>
                          )}

                        {(transferType === 'wallet' ||
                          transferType === 'mobile') &&
                          lookupError &&
                          !isLookingUp && (
                            <View className="mb-4">
                              <AlertBox tone="error" text={lookupError} />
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

                  {amount ? (
                    <View className="mb-5 rounded-2xl border border-border bg-elevated px-5 py-4 dark:border-dark-border dark:bg-dark-elevated">
                      <Eyebrow>Total</Eyebrow>
                      <Money value={Number(amount) || 0} size="lg" className="mt-1" />
                    </View>
                  ) : null}

                  <Button
                    variant="primary"
                    size="lg"
                    onPress={handleSubmit(onSubmit)}
                    isLoading={sendMoneyMutation.isPending}
                    loadingText="Sending"
                  >
                    Send money
                  </Button>

                  <View className="mt-8">
                    <Eyebrow className="mb-2">Recent recipients</Eyebrow>
                    <View className="overflow-hidden rounded-3xl border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated">
                      {RECENT.map((name, index) => (
                        <Pressable
                          key={name}
                          className={cn(
                            'flex-row items-center px-5 py-4',
                            index !== RECENT.length - 1
                              ? 'border-b border-hairline dark:border-dark-hairline'
                              : '',
                          )}
                        >
                          <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-primary-50 dark:bg-primary-900/30">
                            <User size={16} color={palette.primary} />
                          </View>
                          <Text
                            style={{
                              fontFamily: 'PlusJakartaSans_600SemiBold',
                            }}
                            className="text-sm text-foreground dark:text-dark-foreground"
                          >
                            {name}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                </ScrollView>
              </View>
            )}
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
};
