import React, { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import {
  ChevronRight,
  User,
  Bell,
  Moon,
  HelpCircle,
  LogOut,
  SettingsIcon,
} from 'lucide-react-native';
import { colors } from '@/constants/colors';

import { UserAvatar } from '@/components/UserAvatar';
import { useAuthStore } from '@/stores/authStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User as UserType } from '@/types';
import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { useUserProfile } from '@/services/account-services';
import { router } from 'expo-router';

export default function SettingsScreen() {
  const { data: profile } = useUserProfile();

  const { user: currentUser, logout: logUserOut } = useAuthStore(
    (state) => state,
  );
  const { theme, toggleTheme } = useTheme();

  const [notifications, setNotifications] = React.useState(true);
  const user = currentUser || (profile?.data as UserType);

  interface SettingItemProps {
    icon: React.ReactNode;
    title: string;
    onPress: () => void;
    value?: boolean;
    isSwitch?: boolean;
  }

  const SettingItem: React.FC<SettingItemProps> = ({
    icon,
    title,
    onPress,
    value,
    isSwitch = false,
  }) => (
    <TouchableOpacity
      className="flex-row items-center justify-between p-4 border-b border-border dark:border-dark-border bg-card dark:bg-dark-card"
      onPress={onPress}
      disabled={isSwitch}
    >
      <View className="w-6 mr-4 items-center">{icon}</View>
      <Text className="flex-1 text-foreground dark:text-dark-foreground">
        {title}
      </Text>
      <View className="ml-2">
        {isSwitch ? (
          <Switch
            value={value}
            onValueChange={onPress}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#fff"
          />
        ) : (
          <ChevronRight size={20} color={colors.textSecondary} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background py-4">
      <ScrollView className="flex-1">
        {user !== null && (
          <View className="bg-card dark:bg-dark-card p-6 items-center mb-4">
            <UserAvatar
              name={`${user?.first_name} ${user?.last_name}`}
              imageUrl={user?.profile_picture}
              size={80}
            />
            <View className="items-center mt-4 mb-2">
              <Text className="text-xl font-medium text-foreground dark:text-dark-foreground">
                {`${user?.first_name} ${user?.last_name}`}
              </Text>
              <Text className="text-foreground/80 dark:text-dark-foreground/80">
                {user?.phone}
              </Text>
            </View>
          </View>
        )}

        <View className="mb-6">
          <Text className="font-medium text-lg text-foreground dark:text-dark-foreground mx-5 mb-2">
            Account
          </Text>
          <View className="bg-card dark:bg-dark-card">
            <SettingItem
              icon={<User size={22} color={colors.primary} />}
              title="Profile"
              onPress={() => router.push('/profile/personal-info')}
            />
            <SettingItem
              icon={<SettingsIcon size={22} color={colors.primary} />}
              title="Settings"
              onPress={() => router.push('/profile/account-settings')}
            />
          </View>
        </View>

        <View className="mb-6">
          <Text className="font-medium text-lg text-foreground dark:text-dark-foreground mx-5 mb-2">
            Preferences
          </Text>
          <View className="bg-card dark:bg-dark-card">
            <SettingItem
              icon={<Bell size={22} color={colors.primary} />}
              title="Notifications"
              onPress={() => setNotifications(!notifications)}
              value={notifications}
              isSwitch={true}
            />
            <SettingItem
              icon={<Moon size={22} color={colors.primary} />}
              title="Dark Mode"
              onPress={() => toggleTheme()}
              value={theme === 'dark'}
              isSwitch={true}
            />
          </View>
        </View>

        <View className="mb-6">
          <Text className="font-medium text-lg text-foreground dark:text-dark-foreground mx-5 mb-2">
            Support
          </Text>
          <View className="bg-card dark:bg-dark-card">
            <SettingItem
              icon={<HelpCircle size={22} color={colors.primary} />}
              title="Help & Support"
              onPress={() => {}}
              value={undefined}
              isSwitch={false}
            />
          </View>
        </View>

        <Button
          variant="outline"
          color="destructive"
          className="mx-4"
          leftIcon={<LogOut size={20} color={colors.error} />}
          onPress={logUserOut}
        >
          Log Out
        </Button>

        <Text className="text-sm text-center text-foreground/80 dark:text-dark-foreground/80 my-4 mb-8">
          Version 1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
