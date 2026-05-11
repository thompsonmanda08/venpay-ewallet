import { Redirect, Tabs } from 'expo-router';
import {
  HistoryIcon,
  HomeIcon,
  UserIcon,
  ZapIcon,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/components/providers/theme-provider';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useAuthStore } from '@/stores/authStore';

type TabIcon = React.ComponentType<{ size: number; color: string }>;

const SPRING_CONFIG = {
  damping: 18,
  stiffness: 220,
  mass: 0.6,
};

const NavPill = ({
  focused,
  icon: Icon,
  label,
  onPress,
  activeColor,
  activeBg,
  inactiveColor,
}: {
  focused: boolean;
  icon: TabIcon;
  label: string;
  onPress: () => void;
  activeColor: string;
  activeBg: string;
  inactiveColor: string;
}) => {
  const progress = useSharedValue(focused ? 1 : 0);
  const scale = useSharedValue(1);

  React.useEffect(() => {
    progress.value = withSpring(focused ? 1 : 0, SPRING_CONFIG);
  }, [focused]);

  const bgStyle = useAnimatedStyle(() => ({
    backgroundColor: focused ? activeBg : 'transparent',
    transform: [{ scale: scale.value }],
  }));

  const iconColorAnim = useAnimatedStyle(() => ({
    opacity: 1,
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withTiming(0.94, { duration: 80 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, SPRING_CONFIG);
      }}
      accessibilityRole="button"
      accessibilityState={focused ? { selected: true } : {}}
      className="mx-0.5"
    >
      <Animated.View
        layout={LinearTransition.springify().damping(18).stiffness(220).mass(0.6)}
        style={bgStyle}
        className="flex-row items-center justify-center rounded-full px-4 py-3.5"
      >
        <Animated.View style={iconColorAnim}>
          <Icon
            size={focused ? 22 : 24}
            color={focused ? activeColor : inactiveColor}
          />
        </Animated.View>
        {focused ? (
          <Animated.Text
            entering={undefined}
            layout={LinearTransition.springify().damping(18).stiffness(220).mass(0.6)}
            style={{
              fontFamily: 'PlusJakartaSans_700Bold',
              color: activeColor,
              marginLeft: 10,
              fontSize: 14,
              letterSpacing: 0.2,
            }}
          >
            {label}
          </Animated.Text>
        ) : null}
      </Animated.View>
    </Pressable>
  );
};

function TabBarContainer({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{ paddingBottom: insets.bottom + 16 }}
      className="absolute bottom-0 left-0 right-0 items-center"
      pointerEvents="box-none"
    >
      <Animated.View
        layout={LinearTransition.springify().damping(18).stiffness(220).mass(0.6)}
        className="flex-row items-center rounded-full bg-foreground px-3 py-3 dark:bg-dark-elevated"
        style={{
          shadowColor: '#1F1611',
          shadowOffset: { width: 0, height: 16 },
          shadowOpacity: 0.2,
          shadowRadius: 32,
          elevation: 16,
        }}
      >
        {children}
      </Animated.View>
    </View>
  );
}

export default function AppLayout() {
  useFrameworkReady();
  const { isAuthenticated } = useAuthStore();
  const { palette, isDark } = useTheme();

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  const activeColor = '#FFFFFF';
  const activeBg = palette.primary;
  const inactiveColor = 'rgba(255, 255, 255, 0.8)';

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView className="flex-1 bg-background dark:bg-dark-background">
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarShowLabel: false,
            tabBarStyle: {
              position: 'absolute',
              borderTopWidth: 0,
              backgroundColor: 'transparent',
              elevation: 0,
              height: 0,
            },
          }}
          tabBar={({ state, descriptors, navigation }) => (
            <TabBarContainer>
              {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const focused = state.index === index;
                const onPress = () => {
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) {
                    navigation.navigate(route.name, route.params);
                  }
                };
                const icon = (options as any).tabBarIcon as TabIcon | undefined;
                const label = (options.title as string) || route.name;
                if (!icon) return null;
                return (
                  <NavPill
                    key={route.key}
                    focused={focused}
                    icon={icon}
                    label={label}
                    onPress={onPress}
                    activeColor={activeColor}
                    activeBg={activeBg}
                    inactiveColor={inactiveColor}
                  />
                );
              })}
            </TabBarContainer>
          )}
        >
          <Tabs.Screen
            name="index"
            options={{ title: 'Home', tabBarIcon: HomeIcon }}
          />
          <Tabs.Screen
            name="bills"
            options={{ title: 'Bills', tabBarIcon: ZapIcon }}
          />
          <Tabs.Screen
            name="history"
            options={{ title: 'Activity', tabBarIcon: HistoryIcon }}
          />
          <Tabs.Screen
            name="profile"
            options={{ title: 'You', tabBarIcon: UserIcon }}
          />
        </Tabs>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
