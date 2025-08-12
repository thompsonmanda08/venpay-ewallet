import { Tabs, Redirect } from 'expo-router';
import {
  CreditCardIcon,
  FolderOpen,
  HistoryIcon,
  HomeIcon,
  ListChecks,
  User,
  UserIcon,
  ZapIcon,
} from 'lucide-react-native';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useAuthStore } from '@/stores/authStore';
import { colors, primary } from '@/constants/colors';

import { useTheme } from '@/components/providers/theme-provider';
import { cn } from '@/lib/utils';

export default function AppLayout() {
  useFrameworkReady();
  const { isAuthenticated } = useAuthStore();
  const { theme } = useTheme();

  // Redirect to auth if not authenticated
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  const NavButton = ({
    color,
    size,
    focused,
    icon: Icon,
  }: {
    color: string;
    size: number;
    focused: boolean;
    icon: React.ComponentType<{ size: number; color: string }>;
  }) => {
    return (
      <View
        style={{
          backgroundColor: focused ? colors.white : 'transparent',
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          opacity: focused ? 1 : 0.7,
        }}
      >
        <Icon size={size} color={focused ? colors.primary : color} />
      </View>
    );
  };

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView className="flex-1">
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: colors.white,
            tabBarInactiveTintColor: colors.gray[300],
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.primary,
              borderTopWidth: 0,
              paddingBottom: 8,
              paddingTop: 8,
              height: 80,
              borderRadius: 24,
              marginHorizontal: 16,
              marginBottom: 16,
              position: 'absolute',
            },
            tabBarLabelStyle: {
              fontSize: 13,
              fontWeight: '600',
              marginTop: 6,
            },
            tabBarItemStyle: {
              paddingVertical: 4,
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              tabBarIcon: ({ color, size, focused }) => (
                <NavButton
                  focused={focused}
                  color={color}
                  size={size}
                  icon={HomeIcon}
                />
              ),
            }}
          />
          {/* <Tabs.Screen
            name="transfer"
            options={{
              title: 'Transfer',
              tabBarIcon: ({ color, size }) => (
                <CreditCardIcon size={size} color={color} />
              ),
            }}
          /> */}
          <Tabs.Screen
            name="bills"
            options={{
              title: 'Bills',
              tabBarIcon: ({ color, size, focused }) => (
                <NavButton
                  focused={focused}
                  color={color}
                  size={size}
                  icon={ZapIcon}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="history"
            options={{
              title: 'History',
              tabBarIcon: ({ color, size, focused }) => (
                <NavButton
                  focused={focused}
                  color={color}
                  size={size}
                  icon={HistoryIcon}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: 'Profile',
              tabBarIcon: ({ color, size, focused }) => (
                <NavButton
                  focused={focused}
                  color={color}
                  size={size}
                  icon={UserIcon}
                />
              ),
            }}
          />
        </Tabs>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
