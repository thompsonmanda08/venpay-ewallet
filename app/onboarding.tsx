import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowRight, Banknote, Send, ShieldCheck } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { coral, ink } from '@/constants/colors';
import images from '@/constants/images';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';

const { width, height } = Dimensions.get('window');
const HERO_HEIGHT = Math.min(height * 0.5, 460);

type Slide = {
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  body: string;
  Icon: typeof Banknote;
  accentBg: string;
  accentGlow: string;
};

const SLIDES: Slide[] = [
  {
    eyebrow: 'Issue 01 · Wallet',
    titleLead: 'Find best place\nto stay in ',
    titleAccent: 'good price',
    body: 'VenPay brings the calm of a private bank to the convenience of your phone. Move money carefully. Spend deliberately.',
    Icon: Banknote,
    accentBg: coral[500],
    accentGlow: coral[300],
  },
  {
    eyebrow: 'Issue 02 · Movement',
    titleLead: 'Send & receive\n',
    titleAccent: 'instantly.',
    body: 'Pay friends, family, or a stranger across Zambia in a single tap. No queues. No paper. No fuss.',
    Icon: Send,
    accentBg: ink[800],
    accentGlow: ink[400],
  },
  {
    eyebrow: 'Issue 03 · Safety',
    titleLead: 'Quietly\n',
    titleAccent: 'protected.',
    body: 'Biometric locks, a 5-digit PIN, and bank-grade encryption. Your funds stay yours, even if your phone wanders.',
    Icon: ShieldCheck,
    accentBg: coral[600],
    accentGlow: coral[400],
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { setOnboardingComplete } = useAuthStore();
  const scrollRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
    },
  });

  const onMomentumEnd = (e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentIndex(idx);
  };

  const finish = async () => {
    setOnboardingComplete(true);
    await AsyncStorage.setItem('isOnboardingComplete', 'true');
    router.replace('/');
  };

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      const next = currentIndex + 1;
      scrollRef.current?.scrollTo({ x: next * width, animated: true });
      setCurrentIndex(next);
    } else {
      finish();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
      {/* Top bar — wordmark + skip */}
      <View className="flex-row items-center justify-between px-6 pt-2 pb-2">
        <Image
          source={images.wordmark}
          style={{ width: 110, height: 32 }}
          resizeMode="contain"
        />
        <Pressable
          onPress={finish}
          className="rounded-full border border-border bg-elevated px-4 py-2 dark:border-dark-border dark:bg-dark-elevated"
        >
          <Text
            style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
            className="text-xs text-foreground/70 dark:text-dark-foreground/70"
          >
            Skip
          </Text>
        </Pressable>
      </View>

      <Animated.ScrollView
        ref={scrollRef as any}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onMomentumScrollEnd={onMomentumEnd}
        className="flex-1"
      >
        {SLIDES.map((slide, idx) => (
          <SlideView
            key={idx}
            slide={slide}
            index={idx}
            scrollX={scrollX}
          />
        ))}
      </Animated.ScrollView>

      <View className="px-6 pb-6">
        <View className="mb-5 flex-row items-center justify-center gap-2">
          {SLIDES.map((_, idx) => (
            <View
              key={idx}
              className={cn(
                'h-1.5 rounded-full transition-all',
                currentIndex === idx
                  ? 'w-8 bg-primary'
                  : 'w-1.5 bg-hairline dark:bg-dark-hairline',
              )}
            />
          ))}
        </View>
        <Pressable
          onPress={handleNext}
          android_ripple={{ color: 'rgba(255,255,255,0.18)' }}
          style={{
            backgroundColor: coral[500],
            borderRadius: 28,
            paddingVertical: 18,
            paddingHorizontal: 24,
            alignSelf: 'stretch',
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            shadowColor: coral[500],
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.35,
            shadowRadius: 16,
            elevation: 6,
          }}
        >
          <Text
            style={{
              fontFamily: 'PlusJakartaSans_600SemiBold',
              color: '#FFFFFF',
              fontSize: 16,
              letterSpacing: 0.2,
              marginRight: 8,
            }}
          >
            {currentIndex === SLIDES.length - 1 ? 'Get started' : 'Next'}
          </Text>
          <ArrowRight size={18} color="#FFFFFF" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const SlideView: React.FC<{
  slide: Slide;
  index: number;
  scrollX: SharedValue<number>;
}> = ({ slide, index, scrollX }) => {
  const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

  const heroStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [60, 0, 60],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.3, 1, 0.3],
      Extrapolation.CLAMP,
    );
    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.92, 1, 0.92],
      Extrapolation.CLAMP,
    );
    return { opacity, transform: [{ translateY }, { scale }] };
  });

  const textStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [30, 0, 30],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolation.CLAMP,
    );
    return { opacity, transform: [{ translateY }] };
  });

  const Icon = slide.Icon;

  return (
    <View style={{ width }} className="flex-1 px-6 pt-2">
      <Animated.View style={[{ height: HERO_HEIGHT }, heroStyle]}>
        <View
          className="overflow-hidden rounded-[32px]"
          style={{ height: HERO_HEIGHT, backgroundColor: slide.accentBg }}
        >
          {/* decorative orbs */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: -60,
              right: -40,
              width: 200,
              height: 200,
              borderRadius: 200,
              backgroundColor: slide.accentGlow,
              opacity: 0.45,
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              bottom: -60,
              left: -40,
              width: 160,
              height: 160,
              borderRadius: 160,
              backgroundColor: slide.accentGlow,
              opacity: 0.3,
            }}
          />

          <LinearGradient
            colors={[
              'rgba(255,255,255,0)',
              'rgba(0,0,0,0.15)',
              'rgba(0,0,0,0.45)',
            ]}
            style={{ position: 'absolute', inset: 0 }}
          />

          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              padding: 32,
            }}
          >
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 32,
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.18)',
              }}
            >
              <Icon size={48} color="#FFFFFF" />
            </View>
            <Image
              source={images.wordmarkWhite}
              style={{ width: 140, height: 36, opacity: 0.85 }}
              resizeMode="contain"
            />
          </View>
        </View>
      </Animated.View>

      <Animated.View style={[{ marginTop: 28 }, textStyle]}>
        <Text
          style={{
            fontFamily: 'PlusJakartaSans_600SemiBold',
            letterSpacing: 2,
            textTransform: 'uppercase',
            fontSize: 11,
            color: '#776A5E',
            marginBottom: 8,
          }}
        >
          {slide.eyebrow}
        </Text>
        <Text
          style={{
            fontFamily: 'Fraunces_500Medium',
            fontSize: 32,
            lineHeight: 38,
            letterSpacing: -0.8,
            color: '#1F1611',
          }}
        >
          {slide.titleLead}
          <Text style={{ color: coral[500] }}>{slide.titleAccent}</Text>
        </Text>
        <Text
          style={{
            fontFamily: 'PlusJakartaSans_400Regular',
            color: '#776A5E',
            fontSize: 14,
            lineHeight: 22,
            marginTop: 12,
            maxWidth: 340,
          }}
        >
          {slide.body}
        </Text>
      </Animated.View>
    </View>
  );
};
