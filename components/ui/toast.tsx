import {
  AlertTriangle,
  CircleAlert as AlertCircle,
  CircleCheck as CheckCircle,
  Info,
  X,
} from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/components/providers/theme-provider';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

type ToastProps = {
  id: string;
  title: string;
  message: string;
  type: ToastType;
  duration?: number;
  onDismiss: (id: string) => void;
};

const Toast = ({
  id,
  title,
  message,
  type,
  duration = 5000,
  onDismiss,
}: ToastProps) => {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;
  const progress = useRef(new Animated.Value(0)).current;

  const accent = (() => {
    switch (type) {
      case 'success':
        return palette.success;
      case 'error':
        return palette.destructive;
      case 'warning':
        return palette.warning;
      case 'info':
      default:
        return palette.primary;
    }
  })();

  const Icon = (() => {
    switch (type) {
      case 'success':
        return CheckCircle;
      case 'error':
        return AlertCircle;
      case 'warning':
        return AlertTriangle;
      case 'info':
      default:
        return Info;
    }
  })();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(progress, {
      toValue: 1,
      duration: duration - 280,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (!finished) return;
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -20,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => onDismiss(id));
    });
  }, []);

  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: insets.top + 12,
        left: 16,
        right: 16,
        opacity,
        transform: [{ translateY }],
      }}
    >
      <View
        className="overflow-hidden rounded-3xl border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
        style={{
          shadowColor: '#1F1611',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.12,
          shadowRadius: 24,
          elevation: 10,
        }}
      >
        <View className="flex-row items-start px-4 py-4">
          <View
            className="mr-3 h-9 w-9 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${accent}22` }}
          >
            <Icon size={16} color={accent} />
          </View>
          <View className="flex-1">
            <Text
              style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
              className="text-sm text-foreground dark:text-dark-foreground"
            >
              {title}
            </Text>
            {message ? (
              <Text
                style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
                className="mt-0.5 text-xs leading-5 text-muted-foreground dark:text-dark-muted-foreground"
              >
                {message}
              </Text>
            ) : null}
          </View>
          <Pressable
            onPress={() => onDismiss(id)}
            className="ml-3 h-7 w-7 items-center justify-center rounded-full"
          >
            <X size={14} color={palette.mutedForeground} />
          </Pressable>
        </View>
        <Animated.View
          style={{
            height: 2,
            width: progress.interpolate({
              inputRange: [0, 1],
              outputRange: ['100%', '0%'],
            }),
            backgroundColor: accent,
          }}
        />
      </View>
    </Animated.View>
  );
};

export default Toast;
