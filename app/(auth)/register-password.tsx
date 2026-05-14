import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ChevronLeft, Eye, EyeOff, Lock } from 'lucide-react-native';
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
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eyebrow } from '@/components/ui/typography';
import { MAX_PIN_LENGTH, normalizePhone } from '@/constants';
import images from '@/constants/images';
import { uploadKycDocument } from '@/services/file-services';
import { useAuthStore } from '@/stores/authStore';
import { useRegistrationStore } from '@/stores/registrationStore';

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

type Step2Data = z.infer<typeof step2Schema>;

export default function RegisterPasswordScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuthStore();
  const { personalInfo, livenessCaptures, kycDocuments, reset } =
    useRegistrationStore();
  const { palette } = useTheme();

  const form = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: { password: '', confirmPassword: '', PIN1: '', PIN2: '' },
  });

  const onSubmit = async (data: Step2Data) => {
    if (!personalInfo || !livenessCaptures || !kycDocuments) {
      Alert.alert('Missing information', 'Please complete all previous steps.');
      return;
    }

    setIsSubmitting(true);

    try {
      const urisToUpload = [
        livenessCaptures.straight,
        livenessCaptures.left,
        livenessCaptures.right,
        kycDocuments.frontImage,
        ...(kycDocuments.backImage ? [kycDocuments.backImage] : []),
      ];

      await Promise.all(urisToUpload.map((uri) => uploadKycDocument(uri)));

      const response = await register({
        ...personalInfo,
        phone: normalizePhone(personalInfo.phone),
        password: data.password,
        confirmPassword: data.confirmPassword,
      });

      if (response.success) {
        reset();
        router.replace('/(auth)/login');
      }
    } catch {
      Alert.alert('Upload failed', 'Could not upload your documents. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
      <View className="flex-row items-center justify-between px-6 pt-2 pb-3">
        <View className="flex-row items-center">
          <Pressable
            onPress={() => router.back()}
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
        <View className="flex-row items-center gap-2">
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={{
                width: 32,
                height: 6,
                borderRadius: 3,
                backgroundColor: i === 2 ? palette.foreground : '#E5D9C7',
              }}
            />
          ))}
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 48 : 0}
      >
        <ScrollView
          contentContainerStyle={{ padding: 24, paddingTop: 12, paddingBottom: 80 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(450)}>
            <Eyebrow>Step 4 of 4</Eyebrow>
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
                control={form.control}
                name="PIN1"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Create PIN"
                    placeholder="5 digits"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={form.formState.errors.PIN1?.message}
                    secureTextEntry
                    keyboardType="number-pad"
                    maxLength={5}
                    classNames={{ wrapper: 'flex-1' }}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="PIN2"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Confirm PIN"
                    placeholder="5 digits"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={form.formState.errors.PIN2?.message}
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
                control={form.control}
                name="password"
                render={({ field }) => (
                  <Input
                    label="Account Password"
                    placeholder="Min. 8 characters"
                    value={field.value ?? ''}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={form.formState.errors.password?.message}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                    textContentType="none"
                    leftIcon={<Lock size={18} color={palette.mutedForeground} />}
                    rightIcon={
                      <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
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
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <Input
                    label="Confirm password"
                    placeholder="Repeat password"
                    value={field.value ?? ''}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={form.formState.errors.confirmPassword?.message}
                    secureTextEntry={!showConfirm}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                    importantForAutofill="no"
                    textContentType="none"
                    leftIcon={<Lock size={18} color={palette.mutedForeground} />}
                    rightIcon={
                      <Pressable onPress={() => setShowConfirm((v) => !v)} hitSlop={8}>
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
              onPress={form.handleSubmit(onSubmit)}
              isLoading={isSubmitting}
              loadingText="Creating account"
            >
              Create account
            </Button>
          </Animated.View>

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
