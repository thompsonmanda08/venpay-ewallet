import React, { useState, useRef, use } from 'react';
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, router, useRouter } from 'expo-router';

import { mockOnboardingSteps } from '@/constants/mockData';
import { colors } from '@/constants/colors';
import { Button } from '@/components/ui/button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '@/stores/authStore';

const { width } = Dimensions.get('window');

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const { isOnboardingComplete, setOnboardingComplete } = useAuthStore();
  const router = useRouter();

  const handleNext = async () => {
    if (currentIndex < mockOnboardingSteps.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      scrollViewRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      });
    } else {
      // Set onboarding completed in AsyncStorage
      router.replace('/');
      setOnboardingComplete(true);
      await AsyncStorage.setItem('isOnboardingComplete', 'true');
    }
  };

  const handleSkip = async () => {
    router.replace('/');
    // Set onboarding completed in AsyncStorage
    setOnboardingComplete(true);
    await AsyncStorage.setItem('isOnboardingComplete', 'true');
  };

  const handleScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = Math.floor(event.nativeEvent.contentOffset.x / slideSize);
    setCurrentIndex(index);
  };

  if (isOnboardingComplete) {
    return router.replace('/');
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <View style={{ flex: 1 }}>
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 20,
            paddingVertical: 16,
          }}
        >
          <Text
            style={{
              fontSize: 24,
              fontWeight: 'bold',
              color: colors.primary[500],
            }}
          >
            ZeWallet
          </Text>
          <TouchableOpacity onPress={handleSkip}>
            <Text
              style={{
                fontSize: 16,
                color: colors.gray[500],
                fontWeight: '500',
              }}
            >
              Skip
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {mockOnboardingSteps.map((step, index) => (
            <View
              key={step.id}
              style={{
                width,
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 40,
              }}
            >
              <Image
                source={{ uri: step.image }}
                style={{
                  width: 280,
                  height: 280,
                  borderRadius: 20,
                  marginBottom: 40,
                }}
                resizeMode="cover"
              />
              <Text
                style={{
                  fontSize: 28,
                  fontWeight: 'bold',
                  color: colors.gray[900],
                  textAlign: 'center',
                  marginBottom: 16,
                }}
              >
                {step.title}
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.gray[600],
                  textAlign: 'center',
                  lineHeight: 24,
                }}
              >
                {step.description}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Bottom Section */}
        <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
          {/* Pagination Dots */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 40,
            }}
          >
            {mockOnboardingSteps.map((_, index) => (
              <View
                key={index}
                style={{
                  width: currentIndex === index ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor:
                    currentIndex === index
                      ? colors.primary[500]
                      : colors.gray[300],
                  marginHorizontal: 4,
                }}
              />
            ))}
          </View>

          {/* Next Button */}
          <Button onPress={handleNext}>
            {currentIndex === mockOnboardingSteps.length - 1
              ? 'Get Started'
              : 'Next'}
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
