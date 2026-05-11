import { useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';
import { useTheme } from '../providers/theme-provider';

interface AppBarProps {
  title?: string;
  eyebrow?: string;
  showBack?: boolean;
  showNotification?: boolean;
  rightIcon?: React.ComponentType<{ size: number; color: string }>;
  onRightIconPress?: () => void;
  variant?: 'plain' | 'serif';
  classNames?: {
    container?: string;
    title?: string;
    backButton?: string;
  };
}

export default function AppBar({
  title,
  eyebrow,
  showBack = false,
  showNotification = false,
  rightIcon: RightIcon,
  onRightIconPress,
  variant = 'serif',
  classNames,
}: AppBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const navigation = useNavigation();
  const { palette } = useTheme();

  return (
    <View
      style={{ paddingTop: (insets.top || 16) + 8 }}
      className={cn(
        'bg-background dark:bg-dark-background pb-3',
        classNames?.container,
      )}
    >
      <View className="flex-row items-center justify-between px-5">
        <View className="flex-row items-center flex-1">
          {showBack ? (
            <Pressable
              className={cn(
                'mr-3 h-11 w-11 items-center justify-center rounded-full border border-border dark:border-dark-border bg-elevated dark:bg-dark-elevated',
                classNames?.backButton,
              )}
              onPress={() => {
                if (navigation.canGoBack()) router.back();
              }}
            >
              <ArrowLeft size={18} color={palette.foreground} />
            </Pressable>
          ) : null}

          <View className="flex-1">
            {eyebrow ? (
              <Text
                className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
              >
                {eyebrow}
              </Text>
            ) : null}
            {title ? (
              <Text
                style={{
                  fontFamily:
                    variant === 'serif'
                      ? 'Fraunces_500Medium'
                      : 'PlusJakartaSans_600SemiBold',
                  letterSpacing: variant === 'serif' ? -0.5 : 0,
                }}
                className={cn(
                  'text-foreground dark:text-dark-foreground',
                  variant === 'serif' ? 'text-3xl' : 'text-xl',
                  classNames?.title,
                )}
              >
                {title}
              </Text>
            ) : null}
          </View>
        </View>

        <View className="flex-row items-center">
          {showNotification ? (
            <Pressable className="ml-2 h-11 w-11 items-center justify-center rounded-full border border-border dark:border-dark-border bg-elevated dark:bg-dark-elevated">
              <Bell size={18} color={palette.foreground} />
              <View className="absolute top-2.5 right-3 h-1.5 w-1.5 rounded-full bg-primary" />
            </Pressable>
          ) : null}
          {RightIcon ? (
            <Pressable
              className="ml-2 h-11 w-11 items-center justify-center rounded-full border border-border dark:border-dark-border bg-elevated dark:bg-dark-elevated"
              onPress={onRightIconPress}
            >
              <RightIcon size={18} color={palette.foreground} />
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}
