import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { z } from 'zod';

import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { notify } from '@/components/ui/toast-container';
import { Eyebrow } from '@/components/ui/typography';
import { registerNewUser } from '@/services/auth-services';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import { User as UserType } from '@/types';

const registerSchema = z
  .object({
    first_name: z.string().min(3, 'Name must be at least 3 characters'),
    last_name: z.string().min(3, 'Name must be at least 3 characters'),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z
      .string()
      .min(6, 'Confirm password must be at least 6 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

interface RegisterFormProps {
  handleTabChange: (tab: 'login' | 'register') => void;
}

export default function RegisterForm({ handleTabChange }: RegisterFormProps) {
  const router = useRouter();
  const { palette } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const lastNameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    trigger,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    const response = await registerNewUser({
      name: `${data.first_name} ${data.last_name}`,
      email: data.email,
      password: data.password,
    });

    if (response?.success) {
      notify({
        title: 'Account created',
        message: 'Signing you in.',
        duration: 2000,
        type: 'success',
      });
      if (response?.data?.accessToken) {
        useAuthStore.setState({
          isAuthenticated: true,
          user: response?.data?.user as UserType,
        });
        router.replace('/(tabs)');
      } else {
        Alert.alert('Sign in', 'Use your credentials to sign in.', [
          {
            text: 'OK',
            style: 'cancel',
            onPress: () => handleTabChange('login'),
          },
        ]);
      }
      setIsLoading(false);
      return;
    }

    notify({
      title: 'Registration failed',
      message: response?.message || 'Please try again',
      type: 'error',
    });
    setIsLoading(false);
  };

  const handleNext = async (fields: (keyof RegisterFormData)[]) => {
    if (await trigger(fields)) setCurrentStep((prev) => prev + 1);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
    >
      <ScrollView
        contentContainerStyle={{ padding: 24, paddingBottom: 80 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-5 flex-row items-center justify-between">
          <View>
            <Eyebrow>Step {currentStep} of 3</Eyebrow>
            <Text
              style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.8 }}
              className="mt-1 text-2xl text-foreground dark:text-dark-foreground"
            >
              {currentStep === 1
                ? 'Your name.'
                : currentStep === 2
                  ? 'Your email.'
                  : 'A password.'}
            </Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <View
                key={s}
                className={cn(
                  'h-1.5 rounded-full',
                  s <= currentStep
                    ? 'w-6 bg-foreground dark:bg-dark-foreground'
                    : 'w-1.5 bg-hairline dark:bg-dark-hairline',
                )}
              />
            ))}
          </View>
        </View>

        {currentStep === 1 ? (
          <View>
            <Controller
              control={control}
              name="first_name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="First name"
                  placeholder="Mwila"
                  onChangeText={onChange}
                  onBlur={onBlur}
                  value={value}
                  error={errors.first_name?.message}
                  autoCapitalize="words"
                  leftIcon={<User size={18} color={palette.mutedForeground} />}
                  returnKeyType="next"
                  onSubmitEditing={() => lastNameRef.current?.focus()}
                />
              )}
            />
            <Controller
              control={control}
              name="last_name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  ref={lastNameRef}
                  label="Last name"
                  placeholder="Banda"
                  onChangeText={onChange}
                  onBlur={onBlur}
                  value={value}
                  error={errors.last_name?.message}
                  autoCapitalize="words"
                  leftIcon={<User size={18} color={palette.mutedForeground} />}
                  returnKeyType="next"
                  onSubmitEditing={() =>
                    handleNext(['first_name', 'last_name'])
                  }
                />
              )}
            />
            <Button
              variant="primary"
              size="lg"
              className="mt-3"
              onPress={() => handleNext(['first_name', 'last_name'])}
            >
              Continue
            </Button>
          </View>
        ) : null}

        {currentStep === 2 ? (
          <View>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  ref={emailRef}
                  label="Email"
                  placeholder="you@example.com"
                  autoComplete="off"
                  importantForAutofill="no"
                  onChangeText={onChange}
                  onBlur={onBlur}
                  value={value}
                  error={errors.email?.message}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  leftIcon={<Mail size={18} color={palette.mutedForeground} />}
                  returnKeyType="next"
                  onSubmitEditing={() => handleNext(['email'])}
                />
              )}
            />
            <View className="mt-3 flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onPress={() => setCurrentStep(1)}
              >
                Back
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                onPress={() => handleNext(['email'])}
              >
                Continue
              </Button>
            </View>
          </View>
        ) : null}

        {currentStep === 3 ? (
          <View>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  ref={passwordRef}
                  label="Password"
                  placeholder="Min. 6 characters"
                  onChangeText={onChange}
                  autoComplete="off"
                  importantForAutofill="no"
                  onBlur={onBlur}
                  value={value}
                  error={errors.password?.message}
                  secureTextEntry={!showPassword}
                  leftIcon={<Lock size={18} color={palette.mutedForeground} />}
                  rightIcon={
                    <Pressable onPress={() => setShowPassword(!showPassword)}>
                      {showPassword ? (
                        <EyeOff size={18} color={palette.mutedForeground} />
                      ) : (
                        <Eye size={18} color={palette.mutedForeground} />
                      )}
                    </Pressable>
                  }
                  returnKeyType="next"
                  onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                />
              )}
            />
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  ref={confirmPasswordRef}
                  label="Confirm password"
                  placeholder="Repeat password"
                  onChangeText={onChange}
                  onBlur={onBlur}
                  value={value}
                  error={errors.confirmPassword?.message}
                  secureTextEntry={!showConfirmPassword}
                  leftIcon={<Lock size={18} color={palette.mutedForeground} />}
                  rightIcon={
                    <Pressable
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} color={palette.mutedForeground} />
                      ) : (
                        <Eye size={18} color={palette.mutedForeground} />
                      )}
                    </Pressable>
                  }
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit(onSubmit)}
                />
              )}
            />
            <View className="mt-3 flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onPress={() => setCurrentStep(2)}
              >
                Back
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                isLoading={isLoading}
                loadingText="Creating"
                onPress={handleSubmit(onSubmit)}
              >
                Create account
              </Button>
            </View>
          </View>
        ) : null}

        <View className="mt-8 flex-row items-center justify-center">
          <Text className="text-sm text-muted-foreground dark:text-dark-muted-foreground">
            Already with VenPay?{' '}
          </Text>
          <Pressable onPress={() => handleTabChange('login')}>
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
  );
}
