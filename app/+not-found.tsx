import { router } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/typography';

export default function NotFoundScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
      <View className="flex-1 items-center justify-center px-8">
        <Text
          style={{ fontFamily: 'Fraunces_700Bold', letterSpacing: -2 }}
          className="text-[96px] leading-[96px] text-foreground dark:text-dark-foreground"
        >
          404
        </Text>
        <Eyebrow className="mt-2">Lost on the postal route</Eyebrow>
        <Text
          style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
          className="mt-3 text-2xl text-foreground dark:text-dark-foreground"
        >
          This screen doesn't exist.
        </Text>
        <Text className="mt-3 max-w-[280px] text-center text-sm text-muted-foreground dark:text-dark-muted-foreground">
          The page wandered off. Head back to safety and we'll pretend this
          never happened.
        </Text>
        <View className="mt-8 w-full max-w-[280px]">
          <Button variant="primary" onPress={() => router.replace('/')}>
            Return home
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
