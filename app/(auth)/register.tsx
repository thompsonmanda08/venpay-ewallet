import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { router } from 'expo-router';
import {
  ChevronLeft,
  Eye,
  EyeOff,
  IdCard,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eyebrow } from '@/components/ui/typography';
import { MAX_PIN_LENGTH, PHONE_NUMBER_PATTERN, normalizePhone } from '@/constants';
import images from '@/constants/images';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';

const step1Schema = z.object({
  first_name: z.string().min(2, 'First name must be at least 2 characters'),
  last_name: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address').optional(),
  phone: z
    .string()
    .min(1, 'Mobile number is required')
    .regex(PHONE_NUMBER_PATTERN, 'Please enter a valid mobile number'),
  identification_no: z
    .string()
    .min(1, 'NRC number is required')
    .regex(
      /^\d{6}\/\d{2}\/[1-3]$/,
      'NRC must be in format 123456/78/1 (last digit 1, 2, or 3)',
    ),
});

function formatNRC(input: string) {
  const digits = input.replace(/\D/g, '').slice(0, 9);
  if (digits.length <= 6) return digits;
  if (digits.length <= 8) return `${digits.slice(0, 6)}/${digits.slice(6)}`;
  return `${digits.slice(0, 6)}/${digits.slice(6, 8)}/${digits.slice(8, 9)}`;
}

const step2Schema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain uppercase, lowercase, and number',
      ),
    confirmPassword: z.string(),
    PIN1: z.string().min(MAX_PIN_LENGTH).max(MAX_PIN_LENGTH),
    PIN2: z.string().min(MAX_PIN_LENGTH).max(MAX_PIN_LENGTH),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })
  .refine((data) => data.PIN1 === data.PIN2, {
    message: "PINs don't match",
    path: ['PIN2'],
  });

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

export default function RegisterScreen() {
  const [currentStep, setCurrentStep] = useState(1);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { register, isLoading } = useAuthStore();
  const navigation = useNavigation();
  const { palette } = useTheme();

  const step1Form = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      identification_no: '',
    },
  });

  const step2Form = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      password: '',
      confirmPassword: '',
      PIN1: '',
      PIN2: '',
    },
  });

  const onStep1Submit = (data: Step1Data) => {
    setStep1Data(data);
    setCurrentStep(2);
  };

  const onStep2Submit = async (data: Step2Data) => {
    if (!step1Data) return;
    try {
      const response = await register({
        ...step1Data,
        phone: normalizePhone(step1Data.phone),
        password: data.password,
        confirmPassword: data.confirmPassword,
      });
      if (response.success) router.replace('/(auth)/login');
    } catch {
      Alert.alert('Registration Failed', 'Please try again.');
    }
  };

  const goBack = () => {
    if (currentStep === 1) {
      if (navigation.canGoBack()) router.back();
      else router.replace('/');
    } else {
      setCurrentStep(1);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
      <View className="flex-row items-center justify-between px-6 pt-2 pb-3">
        <View className="flex-row items-center">
          <Pressable
            onPress={goBack}
            className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
          >
            <ChevronLeft size={18} color={palette.foreground} />
          </Pressable>
          <Image
            source={images.wordmark}
            style={{ width: 100, height: 28, marginLeft: 12 }}
            resizeMode="contain"
          />
        </View>
        <View className="flex-row items-center">
          <View
            className={cn(
              'h-1.5 w-8 rounded-full',
              currentStep >= 1
                ? 'bg-foreground dark:bg-dark-foreground'
                : 'bg-hairline dark:bg-dark-hairline',
            )}
          />
          <View
            className={cn(
              'ml-2 h-1.5 w-8 rounded-full',
              currentStep >= 2
                ? 'bg-foreground dark:bg-dark-foreground'
                : 'bg-hairline dark:bg-dark-hairline',
            )}
          />
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 48 : 0}
      >
        <ScrollView
          contentContainerStyle={{
            padding: 24,
            paddingTop: 12,
            paddingBottom: 80,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {currentStep === 1 ? (
            <Animated.View entering={FadeInDown.duration(450)}>
              <Eyebrow>Step 1 of 2</Eyebrow>
              <Text
                style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -1 }}
                className="mt-2 text-[40px] leading-[56px] text-foreground dark:text-dark-foreground"
              >
                Tell us{'\n'}about you.
              </Text>
              <Text className="mt-3 mb-8 text-sm leading-6 text-muted-foreground dark:text-dark-muted-foreground">
                Your details stay private. We use them to verify your identity
                with the National Registration office.
              </Text>

              <View className="flex-row gap-3">
                <Controller
                  control={step1Form.control}
                  name="first_name"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="First name"
                      placeholder="Mwila"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={step1Form.formState.errors.first_name?.message}
                      classNames={{ wrapper: 'flex-1' }}
                    />
                  )}
                />
                <Controller
                  control={step1Form.control}
                  name="last_name"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Last name"
                      placeholder="Banda"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={step1Form.formState.errors.last_name?.message}
                      classNames={{ wrapper: 'flex-1' }}
                    />
                  )}
                />
              </View>

              <Controller
                control={step1Form.control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email"
                    placeholder="you@example.com"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={step1Form.formState.errors.email?.message}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    leftIcon={
                      <Mail size={18} color={palette.mutedForeground} />
                    }
                  />
                )}
              />

              <Controller
                control={step1Form.control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Mobile number"
                    placeholder="+260 977 123 456"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={step1Form.formState.errors.phone?.message}
                    keyboardType="phone-pad"
                    leftIcon={
                      <Phone size={18} color={palette.mutedForeground} />
                    }
                  />
                )}
              />

              <Controller
                control={step1Form.control}
                name="identification_no"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="NRC number"
                    placeholder="123456/78/1"
                    value={value}
                    onChangeText={(t) => onChange(formatNRC(t))}
                    onBlur={onBlur}
                    error={
                      step1Form.formState.errors.identification_no?.message
                    }
                    keyboardType="number-pad"
                    maxLength={11}
                    leftIcon={
                      <IdCard size={18} color={palette.mutedForeground} />
                    }
                  />
                )}
              />

              <Button
                variant="primary"
                size="lg"
                className="mt-4"
                onPress={step1Form.handleSubmit(onStep1Submit)}
              >
                Continue
              </Button>
            </Animated.View>
          ) : (
            <View>
              <Eyebrow>Step 2 of 2</Eyebrow>
              <Text
                style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -1 }}
                className="mt-2 text-[40px] leading-[56px] text-foreground dark:text-dark-foreground"
              >
                Secure{'\n'}your account.
              </Text>
              <Text className="mt-3 mb-8 text-sm leading-6 text-muted-foreground dark:text-dark-muted-foreground">
                Choose a strong password and a 5-digit PIN. The PIN authorises
                payments.
              </Text>
              <View className="mt-2 mb-3">
                <Eyebrow>Transaction PIN</Eyebrow>
              </View>
              <View className="flex-row gap-3 mb-4">
                <Controller
                  control={step2Form.control}
                  name="PIN1"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Create PIN"
                      placeholder="5 digits"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={step2Form.formState.errors.PIN1?.message}
                      secureTextEntry
                      keyboardType="number-pad"
                      maxLength={5}
                      classNames={{ wrapper: 'flex-1' }}
                    />
                  )}
                />
                <Controller
                  control={step2Form.control}
                  name="PIN2"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Confirm PIN"
                      placeholder="5 digits"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={step2Form.formState.errors.PIN2?.message}
                      secureTextEntry
                      keyboardType="number-pad"
                      maxLength={5}
                      classNames={{ wrapper: 'flex-1' }}
                    />
                  )}
                />
              </View>

              <View className="flex-col gap-2 mb-4">
                <Controller
                  control={step2Form.control}
                  name="password"
                  render={({ field }) => (
                    <Input
                      label="Account Password"
                      placeholder="Min. 8 characters"
                      value={field.value ?? ''}
                      onChangeText={field.onChange}
                      onBlur={field.onBlur}
                      error={step2Form.formState.errors.password?.message}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="off"
                      textContentType="none"
                      leftIcon={
                        <Lock size={18} color={palette.mutedForeground} />
                      }
                      rightIcon={
                        <Pressable
                          onPress={() => setShowPassword((v) => !v)}
                          hitSlop={8}
                        >
                          {showPassword ? (
                            <EyeOff size={18} color={palette.mutedForeground} />
                          ) : (
                            <Eye size={18} color={palette.mutedForeground} />
                          )}
                        </Pressable>
                      }
                    />
                  )}
                />
                <Controller
                  control={step2Form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <Input
                      label="Confirm password"
                      placeholder="Repeat password"
                      value={field.value ?? ''}
                      onChangeText={field.onChange}
                      onBlur={field.onBlur}
                      error={
                        step2Form.formState.errors.confirmPassword?.message
                      }
                      secureTextEntry={!showConfirm}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="off"
                      importantForAutofill="no"
                      textContentType="none"
                      leftIcon={
                        <Lock size={18} color={palette.mutedForeground} />
                      }
                      rightIcon={
                        <Pressable
                          onPress={() => setShowConfirm((v) => !v)}
                          hitSlop={8}
                        >
                          {showConfirm ? (
                            <EyeOff size={18} color={palette.mutedForeground} />
                          ) : (
                            <Eye size={18} color={palette.mutedForeground} />
                          )}
                        </Pressable>
                      }
                    />
                  )}
                />
              </View>
              <Button
                variant="primary"
                size="lg"
                className="mt-4"
                onPress={step2Form.handleSubmit(onStep2Submit)}
                isLoading={isLoading}
                loadingText="Creating account"
              >
                Create account
              </Button>
            </View>
          )}

          <View className="mt-8 flex-row items-center justify-center">
            <Text className="text-sm text-muted-foreground dark:text-dark-muted-foreground">
              Already with VenPay?{' '}
            </Text>
            <Pressable onPress={() => router.push('/(auth)/login')}>
              <Text
                style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                className="text-sm text-foreground underline dark:text-dark-foreground"
              >
                Sign in
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
