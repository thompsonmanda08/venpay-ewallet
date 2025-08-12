import '../global.css';

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ThemeProvider } from '@/components/providers/theme-provider';
import ToastContainer from '@/components/ui/toast-container';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { InitializeUserSession } from '@/stores/authStore';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import SplashScreenView from '@/components/SplashScreen';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 3 * 60 * 1000, // 3 minutes
    },
  },
});

// Ensure splash screen stays visible while fonts load
SplashScreen.preventAutoHideAsync();

function RootLayout() {
  useFrameworkReady();

  const [isSplashAnimationComplete, setIsSplashAnimationComplete] =
    useState(false);

  const [fontsLoaded, error] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-Medium': Inter_500Medium,
    'Inter-Bold': Inter_700Bold,
    BadScript: require('../assets/fonts/BadScript-Regular.ttf'),
  });

  useEffect(() => {
    InitializeUserSession();
  }, []);

  useEffect(() => {
    // Only hide splash screen when both fonts are loaded AND splash animation is complete
    if ((fontsLoaded || error) && isSplashAnimationComplete) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, error, isSplashAnimationComplete]);

  // Show splash screen until both fonts are loaded AND splash animation is complete
  if (!fontsLoaded && !error && !isSplashAnimationComplete) {
    return (
      <SplashScreenView
        onAnimationComplete={() => setIsSplashAnimationComplete(true)}
      />
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <GestureHandlerRootView className="flex-1">
          <StatusBar style="auto" />
          <Stack
            screenOptions={{ headerBackTitle: 'Back', headerShown: false }}
          >
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />{' '}
            <Stack.Screen
              name="transaction/[id]"
              options={{
                title: 'Transaction Details',
                headerStyle: { backgroundColor: '#1f2570' },
                headerTintColor: '#fff',
              }}
            />
            <Stack.Screen
              name="bills/[billerId]"
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="deposit"
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="withdraw"
              options={{
                headerShown: false,
              }}
            />
          </Stack>
          <ToastContainer />
        </GestureHandlerRootView>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default RootLayout;
