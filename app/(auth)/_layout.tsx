import { useAuthStore } from '@/stores/authStore';
import { Redirect, Stack } from 'expo-router';
import React from 'react';

export default function AuthLayout() {
  const { isAuthenticated } = useAuthStore();

  // AUTHENTICATED
  // if (isAuthenticated) {
  //   return <Redirect href="/(tabs)" />;
  // }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="otp" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
