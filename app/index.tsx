import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight } from 'lucide-react-native';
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
              style={{ marginTop: 36, gap: 14 }}
            >
              <Pressable
                onPress={() => router.replace('/(auth)/register')}
                android_ripple={{ color: 'rgba(255,255,255,0.18)' }}
                style={{
                  borderRadius: 32,
                  overflow: 'hidden',
                  shadowColor: coral[500],
                  shadowOffset: { width: 0, height: 14 },
                  shadowOpacity: 0.5,
                  shadowRadius: 24,
                  elevation: 14,
                }}
              >
                <LinearGradient
                  colors={[coral[400], coral[600]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    paddingVertical: 18,
                    paddingLeft: 28,
                    paddingRight: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text
                    style={{
                      fontFamily: 'Fraunces_500Medium',
                      color: '#FFFFFF',
                      fontSize: 19,
                      letterSpacing: -0.3,
                    }}
                  >
                    Get started
                  </Text>
                  <View
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 21,
                      backgroundColor: 'rgba(255, 255, 255, 0.22)',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1,
                      borderColor: 'rgba(255, 255, 255, 0.28)',
                    }}
                  >
                    <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
                  </View>
                </LinearGradient>
              </Pressable>

              <Pressable
                onPress={() => router.replace('/(auth)/login')}
                android_ripple={{ color: 'rgba(244,236,236,0.08)' }}
                style={{
                  borderRadius: 32,
                  overflow: 'hidden',
                  borderWidth: 1,
                  borderColor: 'rgba(244, 236, 236, 0.22)',
                  backgroundColor: 'rgba(244, 236, 236, 0.05)',
                  paddingVertical: 17,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontFamily: 'PlusJakartaSans_600SemiBold',
                    color: '#F4ECEC',
                    fontSize: 15,
                    letterSpacing: 0.3,
                  }}
                >
                  I already have an account
                </Text>
              </Pressable>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 10,
                  gap: 8,
                }}
              >
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: coral[400],
                    opacity: 0.6,
                  }}
                />
                <Text
                  style={{
                    fontFamily: 'PlusJakartaSans_500Medium',
                    color: 'rgba(244, 236, 236, 0.5)',
                    fontSize: 10.5,
                    letterSpacing: 1.6,
                    textTransform: 'uppercase',
                  }}
                >
                  Terms & Conditions apply
                </Text>
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: coral[400],
                    opacity: 0.6,
                  }}
                />
              </View>
            </Animated.View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
