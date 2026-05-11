import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Dimensions, Image, Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { coral, ink } from '@/constants/colors';
import images from '@/constants/images';
import { useAuthStore } from '@/stores/authStore';

const { width } = Dimensions.get('window');

export default function App() {
  const { isAuthenticated, isOnboardingComplete } = useAuthStore();

  if (!isOnboardingComplete) {
    return <Redirect href="/onboarding" />;
  }
  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: ink[900] }}>
      <StatusBar style="light" />

      {/* Background atmosphere */}
      <LinearGradient
        colors={[ink[700], ink[900], ink[950]]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: 'absolute', inset: 0 }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -width * 0.25,
          right: -width * 0.2,
          width: width,
          height: width,
          borderRadius: width,
          backgroundColor: coral[500],
          opacity: 0.35,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: -width * 0.3,
          left: -width * 0.3,
          width: width * 0.85,
          height: width * 0.85,
          borderRadius: width,
          backgroundColor: coral[700],
          opacity: 0.3,
        }}
      />

      <SafeAreaView style={{ flex: 1 }}>
        <View
          style={{
            flex: 1,
            paddingHorizontal: 28,
            paddingBottom: 32,
            paddingTop: 24,
          }}
        >
          <Animated.View entering={FadeInDown.duration(550)}>
            <Image
              source={images.wordmarkWhite}
              style={{ width: 180, height: 50 }}
              resizeMode="contain"
            />
          </Animated.View>

          <View style={{ flex: 1, justifyContent: 'flex-end' }}>
            <Animated.View entering={FadeInUp.delay(150).duration(650)}>
              <Text
                style={{
                  fontFamily: 'PlusJakartaSans_600SemiBold',
                  color: 'rgba(244, 236, 236, 0.65)',
                  fontSize: 11,
                  letterSpacing: 2.5,
                  textTransform: 'uppercase',
                  marginBottom: 12,
                }}
              >
                Manage your money
              </Text>
              <Text
                style={{
                  fontFamily: 'Fraunces_500Medium',
                  color: '#F4ECEC',
                  fontSize: 44,
                  lineHeight: 48,
                  letterSpacing: -1.2,
                }}
              >
                Seamlessly{'\n'}
                <Text style={{ color: coral[400] }}>& intuitively.</Text>
              </Text>
              <Text
                style={{
                  fontFamily: 'PlusJakartaSans_400Regular',
                  color: 'rgba(244, 236, 236, 0.7)',
                  fontSize: 15,
                  lineHeight: 24,
                  marginTop: 14,
                  maxWidth: 320,
                }}
              >
                Send, receive, pay bills, and grow your savings — all from one
                place.
              </Text>
            </Animated.View>

            <Animated.View
              entering={FadeInUp.delay(280).duration(550)}
              style={{ marginTop: 36, gap: 12 }}
            >
              <Pressable
                onPress={() => router.replace('/(auth)/register')}
                style={({ pressed }) => ({
                  backgroundColor: coral[500],
                  paddingVertical: 18,
                  borderRadius: 28,
                  alignItems: 'center',
                  opacity: pressed ? 0.9 : 1,
                })}
              >
                <Text
                  style={{
                    fontFamily: 'PlusJakartaSans_600SemiBold',
                    color: '#FFFFFF',
                    fontSize: 16,
                    letterSpacing: 0.2,
                  }}
                >
                  Get started
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.replace('/(auth)/login')}
                style={({ pressed }) => ({
                  borderColor: 'rgba(244, 236, 236, 0.25)',
                  borderWidth: 1,
                  paddingVertical: 18,
                  borderRadius: 28,
                  alignItems: 'center',
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Text
                  style={{
                    fontFamily: 'PlusJakartaSans_600SemiBold',
                    color: '#F4ECEC',
                    fontSize: 16,
                    letterSpacing: 0.2,
                  }}
                >
                  Sign in
                </Text>
              </Pressable>

              <Text
                style={{
                  fontFamily: 'PlusJakartaSans_400Regular',
                  color: 'rgba(244, 236, 236, 0.45)',
                  fontSize: 11,
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  textAlign: 'center',
                  marginTop: 12,
                }}
              >
                Terms and Conditions apply
              </Text>
            </Animated.View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
