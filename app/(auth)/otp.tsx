import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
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

import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

const OTP_LENGTH = 6;
const RESEND_AFTER_SECONDS = 30;

export default function OtpScreen() {
  const { palette } = useTheme();
  const { destination } = useLocalSearchParams<{ destination?: string }>();
  const masked = destination ?? '+260 ••• ••• 456';

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_AFTER_SECONDS);
  const [submitting, setSubmitting] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (secondsLeft === 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const setDigit = (idx: number, value: string) => {
    const next = [...digits];
    next[idx] = value.replace(/\D/g, '').slice(-1);
    setDigits(next);
    if (value && idx < OTP_LENGTH - 1) inputs.current[idx + 1]?.focus();
  };

  const onKeyPress = (idx: number, key: string) => {
    if (key === 'Backspace' && !digits[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const code = digits.join('');
  const canSubmit = code.length === OTP_LENGTH;

  const onSubmit = async () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      router.replace('/(tabs)');
    }, 600);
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
            <Eyebrow>Two-factor verification</Eyebrow>
            <Text
              style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -1 }}
              className="mt-2 text-[40px] leading-[56px] text-foreground dark:text-dark-foreground"
            >
              Enter your{'\n'}6-digit code.
            </Text>
            <Text className="mt-3 mb-8 text-sm leading-6 text-muted-foreground dark:text-dark-muted-foreground">
              We sent a code to{' '}
              <Text
                style={{ fontFamily: 'JetBrainsMono_500Medium' }}
                className="text-foreground dark:text-dark-foreground"
              >
                {masked}
              </Text>
              . It expires in 5 minutes.
            </Text>
          </Animated.View>

          <Animated.View
            entering={FadeInUp.delay(120).duration(550)}
            className="flex-row justify-between"
          >
            {digits.map((digit, idx) => (
              <View
                key={idx}
                className={cn(
                  'h-16 w-12 items-center justify-center rounded-2xl border bg-elevated dark:bg-dark-elevated',
                  digit
                    ? 'border-foreground dark:border-dark-foreground'
                    : 'border-border dark:border-dark-border',
                )}
              >
                <TextInput
                  ref={(r) => {
                    inputs.current[idx] = r;
                  }}
                  value={digit}
                  onChangeText={(v) => setDigit(idx, v)}
                  onKeyPress={({ nativeEvent }) =>
                    onKeyPress(idx, nativeEvent.key)
                  }
                  keyboardType="number-pad"
                  maxLength={1}
                  style={{
                    fontFamily: 'Fraunces_500Medium',
                    fontSize: 28,
                    color: palette.foreground,
                    textAlign: 'center',
                    width: '100%',
                    height: '100%',
                  }}
                />
              </View>
            ))}
          </Animated.View>

          <Button
            variant="primary"
            size="lg"
            className="mt-8"
            disabled={!canSubmit}
            isLoading={submitting}
            loadingText="Verifying"
            onPress={onSubmit}
          >
            Verify
          </Button>

          <View className="mt-6 items-center">
            {secondsLeft > 0 ? (
              <Text
                style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
                className="text-sm text-muted-foreground dark:text-dark-muted-foreground"
              >
                Resend code in{' '}
                <Text
                  style={{ fontFamily: 'JetBrainsMono_500Medium' }}
                  className="text-foreground dark:text-dark-foreground"
                >
                  {secondsLeft.toString().padStart(2, '0')}s
                </Text>
              </Text>
            ) : (
              <Pressable onPress={() => setSecondsLeft(RESEND_AFTER_SECONDS)}>
                <Text
                  style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                  className="text-sm text-primary underline"
                >
                  Resend code
                </Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
