import { Redirect, router } from 'expo-router';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/ui/button';
import images from '@/constants/images';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';

export default function App() {
  const { isAuthenticated, isOnboardingComplete } = useAuthStore();

  // ONBOARDING - redirect to onboarding
  if (!isOnboardingComplete) {
    return <Redirect href="/onboarding" />;
  }

  // AUTHENTICATED - redirect to tabs
  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  // NOT AUTHENTICATED - COMPLETE ONBOARDING - show welcome screen
  return (
    <SafeAreaView className="flex-1 bg-background py-4">
      <Image
        source={images.welcome}
        className="h-[420px] top-12 absolute w-screen"
        resizeMode="contain"
      />

      <ScrollView contentContainerStyle={{ height: '100%' }} bounces={false}>
        <View className="items-center justify-between gap-4 w-full min-h-[85vh] h-full px-4 py-8">
          <Image
            source={images.fullWordmark}
            className="w-[280px] h-[90px] mb-[calc(100%-90px)] z-50 rounded-b-md"
            resizeMode="contain"
          />

          <LinearGradient
            // Background Linear Gradient
            colors={[
              'rgba(255,255,255, 1)',
              'rgba(255,255,255,0.8)',
              'transparent',
            ]}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: 480,
            }}
          />

          <View className="flex-1 flex-col w-full items-center ">
            <View className="flex justify-center items-center mt-auto max-w-[380px] gap-4">
              <Text className="text-2xl text-primary text-center font-normal">
                Work Smarter. Save Better.
              </Text>
              <View className="flex-row gap-1">
                <Text className="text-primary text-4xl font-black">
                  Bank with{' '}
                </Text>
                <Text className="text-secondary text-4xl font-bold">
                  ZeWallet.
                </Text>
              </View>
            </View>

            <Text className="text-foreground/50 text-xl mt-4 text-center font-serif mb-4">
              Innovate effortlessly. Stay perfectly synced.
            </Text>

            {/* GET STARTED */}
            <View className="flex-col gap-4 mt-8 w-full">
              <Button
                className={cn('w-full')}
                onPress={() => router.replace('/(auth)/register')}
              >
                Get Started
              </Button>
              <Button
                variant="outline"
                className={cn('w-full text-black')}
                onPress={() => router.replace('/(auth)/login')}
              >
                {/* <Text className="text-primary text-xl font-semibold">Login</Text> */}
                Login
              </Button>
            </View>

            <View className="flex-row gap-1 items-center mt-6 mb-2">
              <Text className="text-foreground/50 text-xl  leading-8 text-center font-seriff italic ">
                Powered by
              </Text>
              <Image
                source={images.payboss}
                className="w-[80px] h-[50px]"
                resizeMode="contain"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
