import React from 'react';
import { View, ViewProps } from 'react-native';

import { cn } from '@/lib/utils';

type CardVariant = 'surface' | 'elevated' | 'outline' | 'tint' | 'flat';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padded?: boolean;
  className?: string;
  // Back-compat alias — old code passed `variant="gradient"` or `padding` number.
  padding?: number;
}

const variantClasses: Record<CardVariant, string> = {
  surface: 'bg-surface dark:bg-dark-surface',
  elevated: 'bg-elevated dark:bg-dark-elevated',
  outline:
    'bg-transparent border border-border dark:border-dark-border',
  tint: 'bg-primary-50 dark:bg-primary-900/30',
  flat: 'bg-elevated dark:bg-dark-elevated',
};

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'surface',
  padded = true,
  className,
  style,
  ...props
}) => {
  return (
    <View
      className={cn(
        'rounded-3xl',
        variantClasses[variant],
        padded ? 'p-5' : '',
        className,
      )}
      style={style}
      {...props}
    >
      {children}
    </View>
  );
};
