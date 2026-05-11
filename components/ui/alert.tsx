import React from 'react';
import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';

type AlertTone = 'info' | 'success' | 'warning' | 'error';

interface AlertBoxProps {
  text: string;
  tone?: AlertTone;
  Icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  classNames?: {
    container?: string;
    text?: string;
    icon?: string;
  };
  // Back-compat aliases
  color?: 'default' | 'warning' | 'error' | 'info' | 'success';
}

const containerByTone: Record<AlertTone, string> = {
  info: 'bg-secondary-100 dark:bg-secondary-900/30',
  success: 'bg-jade-100 dark:bg-jade-900/30',
  warning: 'bg-warning-50 dark:bg-warning-800/30',
  error: 'bg-destructive-50 dark:bg-destructive-800/30',
};

const textByTone: Record<AlertTone, string> = {
  info: 'text-secondary-800 dark:text-secondary-100',
  success: 'text-jade-700 dark:text-jade-200',
  warning: 'text-warning-800 dark:text-warning-50',
  error: 'text-destructive dark:text-destructive-50',
};

const sizeContainer: Record<NonNullable<AlertBoxProps['size']>, string> = {
  sm: 'px-3 py-2',
  md: 'px-4 py-3',
  lg: 'px-5 py-4',
};

const sizeText: Record<NonNullable<AlertBoxProps['size']>, string> = {
  sm: 'text-sm',
  md: 'text-sm',
  lg: 'text-base',
};

const resolveTone = (
  tone: AlertTone | undefined,
  color: AlertBoxProps['color'],
): AlertTone => {
  if (tone) return tone;
  if (color === 'warning') return 'warning';
  if (color === 'error') return 'error';
  if (color === 'success') return 'success';
  return 'info';
};

export const AlertBox = ({
  text,
  Icon,
  size = 'md',
  tone,
  color,
  className,
  classNames,
}: AlertBoxProps) => {
  const t = resolveTone(tone, color);

  return (
    <View
      className={cn(
        'flex-row items-center rounded-2xl',
        sizeContainer[size],
        containerByTone[t],
        className,
        classNames?.container,
      )}
    >
      {Icon ? (
        <View className={cn('mr-3', classNames?.icon)}>{Icon}</View>
      ) : null}
      <Text
        className={cn(
          'flex-1 font-medium',
          sizeText[size],
          textByTone[t],
          classNames?.text,
        )}
      >
        {text}
      </Text>
    </View>
  );
};
