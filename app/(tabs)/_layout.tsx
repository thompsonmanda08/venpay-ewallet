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
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useAuthStore } from '@/stores/authStore';
import { colors, primary } from '@/constants/colors';

import { useTheme } from '@/components/providers/theme-provider';

export default function AppLayout() {
  useFrameworkReady();
  const { isAuthenticated } = useAuthStore();
  const { theme } = useTheme();

  // Redirect to auth if not authenticated
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView className="flex-1">
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textSecondary,
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.primary[500],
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
              fontSize: 11,
              fontWeight: '600',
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
              tabBarIcon: ({ color, size }) => (
                <HomeIcon size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="transfer"
            options={{
              title: 'Transfer',
              tabBarIcon: ({ color, size }) => (
                <CreditCardIcon size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="bills"
            options={{
              title: 'Bills',
              tabBarIcon: ({ color, size }) => (
                <ZapIcon size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="history"
            options={{
              title: 'History',
              tabBarIcon: ({ color, size }) => (
                <HistoryIcon size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: 'Profile',
              tabBarIcon: ({ color, size }) => (
                <UserIcon size={size} color={color} />
              ),
            }}
          />
        </Tabs>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
