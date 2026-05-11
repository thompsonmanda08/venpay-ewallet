import '../global.css';

import {
  Fraunces_500Medium,
  Fraunces_500Medium_Italic,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import SplashScreenView from '@/components/SplashScreen';
import { ThemeProvider, useTheme } from '@/components/providers/theme-provider';
import ToastContainer from '@/components/ui/toast-container';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { InitializeUserSession } from '@/stores/authStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 3 * 60 * 1000,
    },
  },
});

SplashScreen.preventAutoHideAsync();

function ThemedStatusBar() {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? 'light' : 'dark'} />;
}

function RootLayout() {
  useFrameworkReady();

  const [splashDone, setSplashDone] = useState(false);

  const [fontsLoaded, fontError] = useFonts({
    Fraunces_500Medium,
    Fraunces_500Medium_Italic,
    Fraunces_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
    BadScript: require('../assets/fonts/BadScript-Regular.ttf'),
  });

  useEffect(() => {
    InitializeUserSession();
  }, []);

  useEffect(() => {
    if ((fontsLoaded || fontError) && splashDone) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, splashDone]);

  if (!fontsLoaded && !fontError) {
    return <SplashScreenView onAnimationComplete={() => setSplashDone(true)} />;
  }

  if (!splashDone) {
    return <SplashScreenView onAnimationComplete={() => setSplashDone(true)} />;
  }

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView className="flex-1">
          <ThemedStatusBar />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: 'transparent' },
              animation: 'fade',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="transaction/[id]"
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen name="bills/[billerId]" />
            <Stack.Screen name="deposit" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="withdraw" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="+not-found" />
          </Stack>
          <ToastContainer />
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default RootLayout;
