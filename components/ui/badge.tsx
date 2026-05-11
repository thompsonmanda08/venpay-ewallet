import React from 'react';
import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary' | 'info';

interface BadgeProps {
  text: string;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-sand-200 dark:bg-dark-surface',
  success: 'bg-jade-100 dark:bg-jade-900/30',
  warning: 'bg-warning-50 dark:bg-warning-800/30',
  danger: 'bg-destructive-50 dark:bg-destructive-800/30',
  primary: 'bg-primary-100 dark:bg-primary-900/30',
  info: 'bg-secondary-100 dark:bg-secondary-900/30',
};

const toneTextClasses: Record<BadgeTone, string> = {
  neutral: 'text-foreground/70 dark:text-dark-foreground/70',
  success: 'text-jade-700 dark:text-jade-200',
  warning: 'text-warning-800 dark:text-warning-50',
  danger: 'text-destructive dark:text-destructive-50',
  primary: 'text-primary-700 dark:text-primary-200',
  info: 'text-secondary-700 dark:text-secondary-200',
};

const inferTone = (text: string): BadgeTone => {
  const t = text.toLowerCase();
  if (t === 'completed' || t === 'success' || t === 'paid') return 'success';
  if (t === 'pending' || t === 'processing') return 'warning';
  if (t === 'failed' || t === 'error' || t === 'declined') return 'danger';
  return 'neutral';
};

export const Badge = ({ text, tone, className }: BadgeProps) => {
  const resolvedTone = tone ?? inferTone(text);
  return (
    <View
      className={cn(
        'rounded-full px-3 py-1',
        toneClasses[resolvedTone],
        className,
      )}
    >
      <Text
        className={cn(
          'text-[10px] font-semibold uppercase tracking-widest',
          toneTextClasses[resolvedTone],
        )}
      >
        {text}
      </Text>
    </View>
  );
};
