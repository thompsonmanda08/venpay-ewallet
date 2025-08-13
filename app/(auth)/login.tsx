import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { useAuthStore } from '@/stores/authStore';
import { colors } from '@/constants/colors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import images from '@/constants/images';
import { useQueryClient } from '@tanstack/react-query';
import {
  useInvalidateProfile,
  useInvalidateWallet,
} from '@/services/account-services';

const loginSchema = z.object({
  phone: z
    .string()
    .min(1, 'Mobile number is required')
    .regex(/^\+?[0-9]{10,15}$/, 'Please enter a valid mobile number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const queryClient = useQueryClient();

  useInvalidateProfile();
  useInvalidateWallet();

  const { login, isLoading } = useAuthStore();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await login(data);
      queryClient.invalidateQueries();
      if (response.success) router.replace('/(tabs)');
    } catch {
      Alert.alert('Login Failed', 'Invalid credentials. Please try again.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, padding: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ flex: 1, justifyContent: 'center' }}>
            {/* Header */}
            <View style={{ alignItems: 'center', marginBottom: 40 }}>
              <Image
                source={images.logoIcon}
                className="w-[100px] h-[100px]"
                resizeMode="contain"
              />
              <Text
                style={{
                  fontSize: 32,
                  fontWeight: 'bold',
                  color: colors.primary[500],
                  marginBottom: 8,
                }}
              >
                ZeWallet
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.gray[600],
                  textAlign: 'center',
                }}
              >
                Welcome back! Sign in to your account
              </Text>
            </View>

            {/* Login Form */}
            <View className="space-y-4">
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Mobile Number"
                    placeholder="+260 977 123 456"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.phone?.message}
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Password"
                    placeholder="Enter your password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.password?.message}
                    secureTextEntry
                  />
                )}
              />

              <TouchableOpacity
                style={{ alignSelf: 'flex-end', marginBottom: 24 }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.primary[500],
                    fontWeight: '500',
                  }}
                >
                  Forgot Password?
                </Text>
              </TouchableOpacity>

              <Button onPress={handleSubmit(onSubmit)} isLoading={isLoading}>
                Sign In
              </Button>
            </View>

            {/* Register Link */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: 24,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: colors.gray[600],
                  marginRight: 4,
                }}
              >
                Don&apos;t have an account?
              </Text>
              <Button
                variant="link"
                onPress={() => router.push('/(auth)/register')}
              >
                Sign Up
              </Button>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
