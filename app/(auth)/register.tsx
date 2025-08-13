import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Navigator, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ChevronLeft } from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { colors } from '@/constants/colors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useNavigation } from '@react-navigation/native';
import { MAX_PIN_LENGTH } from '@/constants';

const step1Schema = z.object({
  first_name: z.string().min(2, 'First name must be at least 2 characters'),
  last_name: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z
    .string()
    .min(1, 'Mobile number is required')
    .regex(
      /^(260|0)(95|96|97|76|77|75|57)[0-9]{7}$/,
      'Please enter a valid mobile number',
    ),
  identification_no: z.string().min(1, 'NRC number is required'),
});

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
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords don&apos;t match',
    path: ['confirmPassword'],
  });
const step3Schema = z
  .object({
    PIN1: z
      .string()
      .min(MAX_PIN_LENGTH, 'PIN must be 5 characters')
      .max(MAX_PIN_LENGTH, 'PIN must be 5 characters'),
    PIN2: z
      .string()
      .min(MAX_PIN_LENGTH, 'PIN must be 5 characters')
      .max(MAX_PIN_LENGTH, 'PIN must be 5 characters'),
  })
  .refine((data) => data.PIN1 === data.PIN2, {
    message: 'PINs don&apos;t match',
    path: ['PIN2'],
  });

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;
type Step3Data = z.infer<typeof step3Schema>;

export default function RegisterScreen() {
  const [currentStep, setCurrentStep] = useState(1);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const { register, isLoading } = useAuthStore();
  const navigation = useNavigation();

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
    },
  });
  const step3Form = useForm<Step3Data>({
    resolver: zodResolver(step3Schema),
    defaultValues: {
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
      const registrationData = {
        ...step1Data,
        password: data.password,
        confirmPassword: data.confirmPassword,
      };

      const response = await register(registrationData);
      if (response.success) router.replace('/(auth)/login');
    } catch {
      Alert.alert('Registration Failed', 'Please try again.');
    }
  };

  const goBack = () => {
    if (currentStep === 1) {
      if (navigation.canGoBack()) {
        router.back();
      } else {
        router.replace('/');
      }
    } else {
      setCurrentStep(1);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderBottomColor: colors.gray[200],
        }}
      >
        <TouchableOpacity onPress={goBack} style={{ marginRight: 16 }}>
          <ChevronLeft size={24} color={colors.gray[700]} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: '600',
              color: colors.gray[900],
            }}
          >
            Create Account
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: colors.gray[500],
            }}
          >
            Step {currentStep} of 2
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View
        style={{
          height: 4,
          backgroundColor: colors.gray[200],
          marginHorizontal: 20,
          marginVertical: 16,
          borderRadius: 2,
        }}
      >
        <View
          style={{
            height: '100%',
            width: `${(currentStep / 2) * 100}%`,
            backgroundColor: colors.primary[500],
            borderRadius: 2,
          }}
        />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        className="flex-1 h-full"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 48 : 0}
      >
        <ScrollView
          className="flex-1 h-full"
          contentContainerStyle={{ padding: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          {currentStep === 1 ? (
            <View>
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: '600',
                  color: colors.gray[900],
                  marginBottom: 8,
                }}
              >
                Personal Information
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.gray[600],
                  marginBottom: 24,
                }}
              >
                Please provide your personal details
              </Text>

              <Controller
                control={step1Form.control}
                name="first_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="First Name"
                    placeholder="Enter your first name"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={step1Form.formState.errors.first_name?.message}
                  />
                )}
              />

              <Controller
                control={step1Form.control}
                name="last_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Last Name"
                    placeholder="Enter your last name"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={step1Form.formState.errors.last_name?.message}
                  />
                )}
              />

              <Controller
                control={step1Form.control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email Address"
                    placeholder="Enter your email"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={step1Form.formState.errors.email?.message}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                )}
              />

              <Controller
                control={step1Form.control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Mobile Number"
                    placeholder="+260 977 123 456"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={step1Form.formState.errors.phone?.message}
                    keyboardType="phone-pad"
                  />
                )}
              />

              <Controller
                control={step1Form.control}
                name="identification_no"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="NRC Number"
                    placeholder="123456/78/9"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={
                      step1Form.formState.errors.identification_no?.message
                    }
                  />
                )}
              />

              <Button onPress={step1Form.handleSubmit(onStep1Submit)}>
                Continue
              </Button>
            </View>
          ) : (
            <>
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: '600',
                  color: colors.gray[900],
                  marginBottom: 8,
                }}
              >
                Create Password
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.gray[600],
                  marginBottom: 24,
                }}
              >
                Choose a strong password for your account
              </Text>

              <Controller
                control={step2Form.control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Password"
                    placeholder="Enter your password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={step2Form.formState.errors.password?.message}
                    secureTextEntry
                  />
                )}
              />

              <Controller
                control={step2Form.control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Confirm Password"
                    placeholder="Confirm your password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={step2Form.formState.errors.confirmPassword?.message}
                    secureTextEntry
                  />
                )}
              />

              <View className="mt-8">
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: '600',
                    color: colors.gray[900],
                    marginBottom: 8,
                  }}
                >
                  Create a PIN
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[600],
                    marginBottom: 24,
                  }}
                >
                  Create a PIN to authorize your transactions
                </Text>
                <Controller
                  control={step3Form.control}
                  name="PIN1"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Create PIN"
                      placeholder="Create a new PIN"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={step3Form.formState.errors.PIN2?.message}
                      secureTextEntry
                      maxLength={5}
                    />
                  )}
                />

                <Controller
                  control={step3Form.control}
                  name="PIN2"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Confirm PIN"
                      placeholder="Confirm your OIN"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={step3Form.formState.errors.PIN2?.message}
                      secureTextEntry
                      maxLength={5}
                    />
                  )}
                />
              </View>

              <Button
                className="mt-4"
                onPress={step2Form.handleSubmit(onStep2Submit)}
                isLoading={isLoading}
              >
                Create Account
              </Button>
            </>
          )}

          {/* Login Link */}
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
              Already have an account?
            </Text>
            <Button variant="link" onPress={() => router.push('/(auth)/login')}>
              Sign In
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
