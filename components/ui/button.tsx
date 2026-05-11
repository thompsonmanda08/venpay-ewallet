import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  Text,
  View,
} from 'react-native';

import { cn } from '@/lib/utils';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'link'
  | 'destructive'
  | 'surface';

type ButtonVariantInput = ButtonVariant | 'default';

type ButtonSize = 'sm' | 'md' | 'lg';
type ButtonRadius = 'md' | 'lg' | 'xl' | 'full';

interface ButtonProps extends Omit<PressableProps, 'children'> {
  variant?: ButtonVariantInput;
  // Back-compat aliases for older call sites.
  color?: 'primary' | 'secondary' | 'destructive' | 'flat';
  size?: 'default' | ButtonSize;
  radius?: 'default' | ButtonRadius;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
  loadingText?: string;
  children: React.ReactNode;
  className?: string;
  classNames?: {
    container?: string;
    text?: string;
    icon?: string;
  };
}

const resolveSize = (size: ButtonProps['size']): ButtonSize => {
  if (size === 'sm' || size === 'md' || size === 'lg') return size;
  return 'md';
};

const resolveRadius = (radius: ButtonProps['radius']): ButtonRadius => {
  if (radius === 'md' || radius === 'lg' || radius === 'xl' || radius === 'full')
    return radius;
  return 'xl';
};

const resolveVariant = (
  variant: ButtonProps['variant'],
  color: ButtonProps['color'],
): ButtonVariant => {
  // Legacy `default` variant + `color` props.
  if (variant === 'primary' || !variant) {
    if (color === 'destructive') return 'destructive';
    if (color === 'secondary') return 'secondary';
    if (color === 'flat') return 'surface';
    return variant ?? 'primary';
  }
  // Legacy callers pass variant="default" — map to primary.
  if (variant === 'default') return 'primary';
  return variant;
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-4 py-3',
  md: 'px-5 py-4',
  lg: 'px-6 py-5',
};

const radiusClasses: Record<ButtonRadius, string> = {
  md: 'rounded-xl',
  lg: 'rounded-2xl',
  xl: 'rounded-3xl',
  full: 'rounded-full',
};

const textSizeClasses: Record<ButtonSize, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

const variantContainer: Record<ButtonVariant, string> = {
  primary:
    'bg-foreground dark:bg-dark-foreground active:opacity-90',
  secondary:
    'bg-secondary-100 dark:bg-secondary-900/40 active:opacity-90',
  outline:
    'bg-transparent border border-foreground/20 dark:border-dark-foreground/30 active:bg-foreground/5 dark:active:bg-dark-foreground/10',
  ghost:
    'bg-transparent active:bg-foreground/5 dark:active:bg-dark-foreground/5',
  link: 'bg-transparent !px-0 !py-0',
  destructive:
    'bg-destructive active:opacity-90',
  surface:
    'bg-surface dark:bg-dark-surface active:opacity-80',
};

const variantText: Record<ButtonVariant, string> = {
  primary: 'text-background dark:text-dark-background',
  secondary: 'text-secondary-800 dark:text-secondary-100',
  outline: 'text-foreground dark:text-dark-foreground',
  ghost: 'text-foreground dark:text-dark-foreground',
  link: 'text-primary underline underline-offset-4',
  destructive: 'text-white',
  surface: 'text-foreground dark:text-dark-foreground',
};

const variantSpinnerColor: Record<ButtonVariant, string> = {
  primary: '#FAF6F0',
  secondary: '#85402A',
  outline: '#1F1611',
  ghost: '#1F1611',
  link: '#C56B3C',
  destructive: '#FFFFFF',
  surface: '#1F1611',
};

export const Button = ({
  variant,
  color,
  size,
  radius,
  leftIcon,
  rightIcon,
  isLoading = false,
  loadingText,
  className = '',
  classNames = {},
  children,
  disabled,
  ...props
}: ButtonProps) => {
  const v = resolveVariant(variant, color);
  const s = resolveSize(size);
  const r = resolveRadius(radius);

  const containerClasses = cn(
    'flex-row items-center justify-center',
    sizeClasses[s],
    radiusClasses[r],
    variantContainer[v],
    (disabled || isLoading) && v !== 'link' ? 'opacity-60' : '',
    className,
    classNames?.container,
  );

  const textClasses = cn(
    'font-semibold tracking-tight',
    textSizeClasses[s],
    variantText[v],
    classNames?.text,
  );

  return (
    <Pressable
      className={containerClasses}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <View className="flex-row items-center justify-center">
          <ActivityIndicator
            size="small"
            color={variantSpinnerColor[v]}
            style={{ marginRight: loadingText ? 8 : 0 }}
          />
          {loadingText ? <Text className={textClasses}>{loadingText}</Text> : null}
        </View>
      ) : (
        <>
          {leftIcon ? (
            <View className={cn('mr-2', classNames?.icon)}>{leftIcon}</View>
          ) : null}
          <Text className={textClasses}>{children}</Text>
          {rightIcon ? (
            <View className={cn('ml-2', classNames?.icon)}>{rightIcon}</View>
          ) : null}
        </>
      )}
    </Pressable>
  );
};
