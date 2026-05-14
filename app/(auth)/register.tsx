import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { router } from 'expo-router';
import {
  ChevronLeft,
  IdCard,
  Mail,
  Phone,
} from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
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
import { PHONE_NUMBER_PATTERN } from '@/constants';
import images from '@/constants/images';
import { useRegistrationStore } from '@/stores/registrationStore';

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

type Step1Data = z.infer<typeof step1Schema>;

function formatNRC(input: string) {
  const digits = input.replace(/\D/g, '').slice(0, 9);
  if (digits.length <= 6) return digits;
  if (digits.length <= 8) return `${digits.slice(0, 6)}/${digits.slice(6)}`;
  return `${digits.slice(0, 6)}/${digits.slice(6, 8)}/${digits.slice(8, 9)}`;
}

export default function RegisterScreen() {
  const navigation = useNavigation();
  const { palette } = useTheme();
  const { setPersonalInfo } = useRegistrationStore();

  const form = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      identification_no: '',
    },
  });

  const onSubmit = (data: Step1Data) => {
    setPersonalInfo(data);
    router.push('/(auth)/liveness-check');
  };

  const goBack = () => {
    if (navigation.canGoBack()) router.back();
    else router.replace('/');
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
        <View className="flex-row items-center gap-2">
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={{
                width: i === 0 ? 20 : 8,
                height: 6,
                borderRadius: 3,
                backgroundColor: i === 0 ? palette.foreground : '#E5D9C7',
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
            <Eyebrow>Step 1 of 4</Eyebrow>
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
                control={form.control}
                name="first_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="First name"
                    placeholder="Mwila"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={form.formState.errors.first_name?.message}
                    classNames={{ wrapper: 'flex-1' }}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="last_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Last name"
                    placeholder="Banda"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={form.formState.errors.last_name?.message}
                    classNames={{ wrapper: 'flex-1' }}
                  />
                )}
              />
            </View>

            <Controller
              control={form.control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Email"
                  placeholder="you@example.com"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={form.formState.errors.email?.message}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon={<Mail size={18} color={palette.mutedForeground} />}
                />
              )}
            />

            <Controller
              control={form.control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Mobile number"
                  placeholder="+260 977 123 456"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={form.formState.errors.phone?.message}
                  keyboardType="phone-pad"
                  leftIcon={<Phone size={18} color={palette.mutedForeground} />}
                />
              )}
            />

            <Controller
              control={form.control}
              name="identification_no"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="NRC number"
                  placeholder="123456/78/1"
                  value={value}
                  onChangeText={(t) => onChange(formatNRC(t))}
                  onBlur={onBlur}
                  error={form.formState.errors.identification_no?.message}
                  keyboardType="number-pad"
                  maxLength={11}
                  leftIcon={<IdCard size={18} color={palette.mutedForeground} />}
                />
              )}
            />

            <Button
              variant="primary"
              size="lg"
              className="mt-4"
              onPress={form.handleSubmit(onSubmit)}
            >
              Continue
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
