import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { useTheme } from '../providers/theme-provider';

type SpinnerProps = {
  size?: number | 'small' | 'large';
  loadingText?: string;
  tone?: 'primary' | 'foreground' | 'muted';
  className?: string;
  classNames?: {
    base?: string;
    indicator?: string;
    text?: string;
  };
};

export const Spinner = ({
  loadingText,
  size = 'large',
  tone = 'foreground',
  className = '',
  classNames = {},
}: SpinnerProps) => {
  const { palette } = useTheme();
  const color =
    tone === 'primary'
      ? palette.primary
      : tone === 'muted'
        ? palette.mutedForeground
        : palette.foreground;

  return (
    <View
      className={cn('flex-1 items-center justify-center', className, classNames.base)}
    >
      <ActivityIndicator
        size={size}
        color={color}
        style={{ marginBottom: loadingText ? 12 : 0 }}
      />
      {loadingText ? (
        <Text
          className={cn(
            'text-sm font-medium text-muted-foreground dark:text-dark-muted-foreground',
            classNames.text,
          )}
          style={{ letterSpacing: 0.5 }}
        >
          {loadingText}
        </Text>
      ) : null}
    </View>
  );
};
