import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eyebrow } from '@/components/ui/typography';

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { palette } = useTheme();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      console.log('Reset password for:', data.email);
      Alert.alert('Check your inbox', `We sent a reset link to ${data.email}.`);
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Password reset failed', error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 12 }}>
          <Pressable
            onPress={() => router.back()}
            className="mb-8 h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
          >
            <ArrowLeft size={18} color={palette.foreground} />
          </Pressable>

          <Animated.View entering={FadeInDown.duration(450)}>
            <Eyebrow>Account recovery</Eyebrow>
            <Text
              style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -1 }}
              className="mt-2 text-[40px] leading-[56px] text-foreground dark:text-dark-foreground"
            >
              Forgot{'\n'}your password?
            </Text>
            <Text className="mt-3 mb-8 text-sm leading-6 text-muted-foreground dark:text-dark-muted-foreground">
              Enter the email tied to your account and we'll send a secure
              link to set a new one.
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
                />
              )}
            />

            <Button
              variant="primary"
              size="lg"
              className="mt-2"
              onPress={handleSubmit(onSubmit)}
              isLoading={isSubmitting}
              loadingText="Sending link"
            >
              Send reset link
            </Button>

            <Pressable
              onPress={() => router.replace('/(auth)/login')}
              className="mt-6 self-center"
            >
              <Text
                style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                className="text-sm text-foreground/70 underline dark:text-dark-foreground/70"
              >
                Back to sign in
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
