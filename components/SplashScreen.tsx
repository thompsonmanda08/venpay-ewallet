import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Dimensions, Image, Text, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import images from '@/constants/images';
import { coral, ink } from '@/constants/colors';

const { width, height } = Dimensions.get('window');

export default function SplashScreenView({
  onAnimationComplete,
}: {
  onAnimationComplete: () => void;
}) {
  const markOpacity = useSharedValue(0);
  const markTranslate = useSharedValue(24);
  const markScale = useSharedValue(0.92);
  const wordmarkOpacity = useSharedValue(0);
  const wordmarkTranslate = useSharedValue(16);
  const haloPulse = useSharedValue(0.92);

  const animatedMark = useAnimatedStyle(() => ({
    opacity: markOpacity.value,
    transform: [
      { translateY: markTranslate.value },
      { scale: markScale.value },
    ],
  }));

  const animatedWordmark = useAnimatedStyle(() => ({
    opacity: wordmarkOpacity.value,
    transform: [{ translateY: wordmarkTranslate.value }],
  }));

  const animatedHalo = useAnimatedStyle(() => ({
    transform: [{ scale: haloPulse.value }],
    opacity: interpolate(
      haloPulse.value,
      [0.92, 1.06],
      [0.35, 0.6],
      Extrapolation.CLAMP,
    ),
  }));

  useEffect(() => {
    markOpacity.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
    markTranslate.value = withTiming(0, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
    markScale.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
    wordmarkOpacity.value = withDelay(280, withTiming(1, { duration: 600 }));
    wordmarkTranslate.value = withDelay(
      280,
      withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }),
    );
    haloPulse.value = withDelay(
      400,
      withRepeat(
        withTiming(1.06, {
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );

    const timeout = setTimeout(onAnimationComplete, 2200);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: ink[900],
        overflow: 'hidden',
      }}
    >
      <StatusBar style="light" />

      {/* Layered radial washes evoking the Karibu hero gradient */}
      <LinearGradient
        colors={[ink[700], ink[900], ink[950]]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: 'absolute', inset: 0 }}
      />
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: -width * 0.3,
            right: -width * 0.25,
            width: width,
            height: width,
            borderRadius: width,
            backgroundColor: coral[500],
          },
          animatedHalo,
        ]}
      />
      <Animated.View
        style={[
          {
            position: 'absolute',
            bottom: -width * 0.35,
            left: -width * 0.3,
            width: width * 0.9,
            height: width * 0.9,
            borderRadius: width,
            backgroundColor: coral[700],
            opacity: 0.4,
          },
          animatedHalo,
        ]}
      />

      <LinearGradient
        colors={['rgba(10,4,46,0)', 'rgba(10,4,46,0.8)', ink[950]]}
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: height * 0.55,
        }}
      />

      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Animated.View style={animatedMark}>
          <Image
            source={images.icon}
            style={{ width: 120, height: 120 }}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View
          style={[{ marginTop: 28, alignItems: 'center' }, animatedWordmark]}
        >
          <Image
            source={images.wordmarkWhite}
            style={{ width: 220, height: 60 }}
            resizeMode="contain"
          />
          <Text
            style={{
              fontFamily: 'PlusJakartaSans_500Medium',
              color: 'rgba(244, 236, 236, 0.7)',
              fontSize: 13,
              letterSpacing: 2,
              textTransform: 'uppercase',
              marginTop: 8,
            }}
          >
            By PayBoss
          </Text>
        </Animated.View>
      </View>

      <View
        style={{
          position: 'absolute',
          bottom: 40,
          left: 0,
          right: 0,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            fontFamily: 'PlusJakartaSans_400Regular',
            color: 'rgba(244, 236, 236, 0.55)',
            fontSize: 11,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          Made with love · v1.0
        </Text>
      </View>
    </View>
  );
}
