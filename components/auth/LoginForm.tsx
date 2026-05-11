import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { AlertTriangle, Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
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
import { AlertBox } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { notify } from '@/components/ui/toast-container';
import { Eyebrow } from '@/components/ui/typography';
import { loginUser } from '@/services/auth-services';
import { useAuthStore } from '@/stores/authStore';
import { User } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  handleTabChange: (tab: 'login' | 'register') => void;
  onCloseSheet?: () => void;
}

export default function LoginForm({
  handleTabChange,
  onCloseSheet,
}: LoginFormProps) {
  const router = useRouter();
  const { palette } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordRef = useRef<TextInput>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    const response = await loginUser(data);

    if (response?.success) {
      notify({
        title: 'Welcome back',
        message: 'Signed in successfully.',
        duration: 2000,
        type: 'success',
      });
      useAuthStore.setState({
        isAuthenticated: true,
        user: response?.data?.user as User,
      });
      onCloseSheet?.();
      router.replace('/(tabs)');
      return;
    }

    notify({
      title: 'Sign-in failed',
      message: response?.message || 'Please try again',
      type: 'error',
    });
    useAuthStore.setState({ isAuthenticated: false, user: null });
    setError(response?.message || 'Sign-in failed');
    setIsLoading(false);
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
        <Eyebrow>Sign in</Eyebrow>
        <Text
          style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.8 }}
          className="mt-1 mb-6 text-2xl text-foreground dark:text-dark-foreground"
        >
          Welcome back.
        </Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Email"
              placeholder="you@example.com"
              onChangeText={onChange}
              onBlur={onBlur}
              value={value}
              error={errors.email?.message}
              autoCapitalize="none"
              keyboardType="email-address"
              leftIcon={<Mail size={18} color={palette.mutedForeground} />}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              ref={passwordRef}
              label="Password"
              placeholder="Enter your password"
              onChangeText={onChange}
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
              returnKeyType="done"
              onSubmitEditing={handleSubmit(onSubmit)}
            />
          )}
        />

        <Link href="/(auth)/forgot-password" asChild>
          <Pressable onPress={onCloseSheet} className="mb-5 self-end">
            <Text
              style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
              className="text-sm text-primary"
            >
              Forgot password?
            </Text>
          </Pressable>
        </Link>

        {error ? (
          <View className="mb-4">
            <AlertBox
              tone="error"
              text={error}
              Icon={<AlertTriangle size={16} color={palette.destructive} />}
            />
          </View>
        ) : null}

        <Button
          variant="primary"
          size="lg"
          isLoading={isLoading}
          loadingText="Signing in"
          onPress={handleSubmit(onSubmit)}
        >
          Sign in
        </Button>

        <View className="mt-6 flex-row items-center justify-center">
          <Text className="text-sm text-muted-foreground dark:text-dark-muted-foreground">
            New here?{' '}
          </Text>
          <Pressable onPress={() => handleTabChange('register')}>
            <Text
              style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
              className="text-sm text-foreground underline dark:text-dark-foreground"
            >
              Create an account
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
