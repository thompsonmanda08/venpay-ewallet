import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Lock, Phone } from 'lucide-react-native';
import React, { useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eyebrow } from '@/components/ui/typography';
import { PHONE_NUMBER_PATTERN, normalizePhone } from '@/constants';
import images from '@/constants/images';
import {
  useInvalidateProfile,
  useInvalidateWallet,
} from '@/services/account-services';
import { useAuthStore } from '@/stores/authStore';

const loginSchema = z.object({
  phone: z
    .string()
    .min(1, 'Mobile number is required')
    .regex(PHONE_NUMBER_PATTERN, 'Please enter a valid mobile number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const queryClient = useQueryClient();
  const { palette } = useTheme();

  useInvalidateProfile();
  useInvalidateWallet();

  const { login, isLoading } = useAuthStore();

  const passwordRef = useRef<TextInput>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await login({ ...data, phone: normalizePhone(data.phone) });
      queryClient.invalidateQueries();
      if (response.success) router.replace('/(tabs)');
    } catch {
      Alert.alert('Login Failed', 'Invalid credentials. Please try again.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
      <View className="px-6 pt-2 pb-1">
        <Image
          source={images.wordmark}
          style={{ width: 110, height: 32 }}
          resizeMode="contain"
        />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: 8 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(450)} className="mt-2 mb-10">
            <Eyebrow>VenPay · Signing in</Eyebrow>
            <Text
              style={{
                fontFamily: 'Fraunces_500Medium',
                letterSpacing: -1.2,
              }}
              className="mt-2 text-[44px] leading-[60px] text-foreground dark:text-dark-foreground"
            >
              Welcome{'\n'}back.
            </Text>
            <Text
              style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
              className="mt-4 max-w-[300px] text-base leading-7 text-muted-foreground dark:text-dark-muted-foreground"
            >
              Sign in with your mobile number to continue managing your money.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(150).duration(550)}>
            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Mobile number"
                  placeholder="+260 977 123 456"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.phone?.message}
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                  leftIcon={<Phone size={18} color={palette.mutedForeground} />}
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  blurOnSubmit={false}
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
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  secureTextEntry
                  leftIcon={<Lock size={18} color={palette.mutedForeground} />}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit(onSubmit)}
                />
              )}
            />

            <Pressable
              onPress={() => router.push('/(auth)/forgot-password')}
              className="mb-6 self-end"
            >
              <Text
                style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                className="text-sm text-primary"
              >
                Forgot password?
              </Text>
            </Pressable>

            <Button
              variant="primary"
              size="lg"
              onPress={handleSubmit(onSubmit)}
              isLoading={isLoading}
              loadingText="Signing in"
            >
              Sign in
            </Button>

            <View className="mt-8 flex-row items-center">
              <View className="flex-1 h-px bg-hairline dark:bg-dark-hairline" />
              <Text
                style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
                className="mx-3 text-xs uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
              >
                or
              </Text>
              <View className="flex-1 h-px bg-hairline dark:bg-dark-hairline" />
            </View>

            <View className="mt-6 flex-row items-center justify-center">
              <Text
                style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
                className="text-sm text-muted-foreground dark:text-dark-muted-foreground"
              >
                New to VenPay?{' '}
              </Text>
              <Pressable onPress={() => router.push('/(auth)/register')}>
                <Text
                  style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                  className="text-sm text-foreground underline dark:text-dark-foreground"
                >
                  Create an account
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
