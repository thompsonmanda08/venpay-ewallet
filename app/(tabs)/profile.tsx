import { router } from 'expo-router';
import {
  Bell,
  ChevronRight,
  HelpCircle,
  LogOut,
  Moon,
  SettingsIcon,
  ShieldCheckIcon,
  Sun,
  User,
} from 'lucide-react-native';
import React from 'react';
import {
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/typography';
import { UserAvatar } from '@/components/UserAvatar';
import { useUserProfile } from '@/services/account-services';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import { User as UserType } from '@/types';

interface RowProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  onPress?: () => void;
  trailing?: React.ReactNode;
  destructive?: boolean;
  showDivider?: boolean;
}

const Row = ({
  icon,
  label,
  description,
  onPress,
  trailing,
  destructive,
  showDivider = true,
}: RowProps) => {
  return (
    <View>
      <Pressable
        onPress={onPress}
        className="flex-row items-center px-5 py-4"
        disabled={!onPress}
      >
        <View
          className={cn(
            'mr-4 h-10 w-10 items-center justify-center rounded-2xl',
            destructive
              ? 'bg-destructive-50 dark:bg-destructive-800/30'
              : 'bg-surface dark:bg-dark-surface',
          )}
        >
          {icon}
        </View>
        <View className="flex-1">
          <Text
            style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
            className={cn(
              'text-base',
              destructive
                ? 'text-destructive'
                : 'text-foreground dark:text-dark-foreground',
            )}
          >
            {label}
          </Text>
          {description ? (
            <Text
              style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
              className="mt-0.5 text-xs text-muted-foreground dark:text-dark-muted-foreground"
            >
              {description}
            </Text>
          ) : null}
        </View>
        {trailing ?? null}
      </Pressable>
      {showDivider ? (
        <View className="ml-[68px] h-px bg-hairline dark:bg-dark-hairline" />
      ) : null}
    </View>
  );
};

export default function ProfileScreen() {
  const { palette, theme, toggleTheme, isDark } = useTheme();
  const { data: profile } = useUserProfile();
  const { user: currentUser, logout } = useAuthStore((state) => state);
  const user = currentUser || (profile?.data as UserType);

  const [notifications, setNotifications] = React.useState(true);

  return (
    <SafeAreaView
      className="flex-1 bg-background dark:bg-dark-background"
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Animated.View
          entering={FadeInUp.duration(450)}
          className="items-center px-6 pt-6 pb-4"
        >
          <UserAvatar
            name={`${user?.first_name ?? ''} ${user?.last_name ?? ''}`}
            imageUrl={user?.profile_picture}
            size={88}
          />
          <Text
            style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
            className="mt-4 text-2xl text-foreground dark:text-dark-foreground"
          >
            {user?.first_name} {user?.last_name}
          </Text>
          <Text
            style={{ fontFamily: 'JetBrainsMono_400Regular' }}
            className="mt-1 text-xs uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
          >
            {user?.phone}
          </Text>
          {user?.kyc_status ? (
            <View className="mt-3 flex-row items-center rounded-full border border-jade-200 bg-jade-50 px-3 py-1 dark:border-jade-800 dark:bg-jade-900/30">
              <ShieldCheckIcon size={12} color={palette.success} />
              <Text
                style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                className="ml-1.5 text-[10px] uppercase tracking-widest text-jade-700 dark:text-jade-200"
              >
                KYC {user.kyc_status}
              </Text>
            </View>
          ) : null}
        </Animated.View>

        {/* Account section */}
        <View className="mt-6 px-6">
          <Eyebrow>Account</Eyebrow>
        </View>
        <Animated.View
          entering={FadeInUp.delay(100).duration(450)}
          className="mt-2 mx-6 overflow-hidden rounded-3xl border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
        >
          <Row
            icon={<User size={18} color={palette.foreground} />}
            label="Personal information"
            description="Name, email, identification"
            onPress={() => router.push('/profile/personal-info')}
            trailing={<ChevronRight size={18} color={palette.mutedForeground} />}
          />
          <Row
            icon={<SettingsIcon size={18} color={palette.foreground} />}
            label="Account settings"
            description="Password, PIN, language"
            onPress={() => router.push('/profile/account-settings')}
            trailing={<ChevronRight size={18} color={palette.mutedForeground} />}
            showDivider={false}
          />
        </Animated.View>

        {/* Preferences */}
        <View className="mt-6 px-6">
          <Eyebrow>Preferences</Eyebrow>
        </View>
        <Animated.View
          entering={FadeInUp.delay(160).duration(450)}
          className="mt-2 mx-6 overflow-hidden rounded-3xl border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
        >
          <Row
            icon={<Bell size={18} color={palette.foreground} />}
            label="Notifications"
            description="Transaction alerts and offers"
            trailing={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: palette.border, true: palette.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <Row
            icon={
              isDark ? (
                <Moon size={18} color={palette.foreground} />
              ) : (
                <Sun size={18} color={palette.foreground} />
              )
            }
            label="Appearance"
            description={isDark ? 'Dark mode' : 'Light mode'}
            trailing={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: palette.border, true: palette.primary }}
                thumbColor="#FFFFFF"
              />
            }
            showDivider={false}
          />
        </Animated.View>

        {/* Support */}
        <View className="mt-6 px-6">
          <Eyebrow>Support</Eyebrow>
        </View>
        <Animated.View
          entering={FadeInUp.delay(220).duration(450)}
          className="mt-2 mx-6 overflow-hidden rounded-3xl border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
        >
          <Row
            icon={<HelpCircle size={18} color={palette.foreground} />}
            label="Help & support"
            description="Get assistance from our team"
            onPress={() => {}}
            trailing={<ChevronRight size={18} color={palette.mutedForeground} />}
            showDivider={false}
          />
        </Animated.View>

        {/* Logout */}
        <View className="mt-8 px-6">
          <Button
            variant="outline"
            onPress={logout}
            leftIcon={<LogOut size={16} color={palette.destructive} />}
            classNames={{
              container: 'border-destructive/40',
              text: 'text-destructive',
            }}
          >
            Sign out
          </Button>
        </View>

        <Text
          style={{ fontFamily: 'JetBrainsMono_400Regular' }}
          className="mt-6 text-center text-xs uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
        >
          VenPay v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
