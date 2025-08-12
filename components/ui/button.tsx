import { colors } from '@/constants/colors';
import { cn } from '@/lib/utils';
import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  TouchableOpacityProps,
  View,
} from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
  variant?: 'default' | 'outline' | 'ghost' | 'link' | 'destructive';
  color?: 'primary' | 'flat' | 'secondary' | 'destructive';
  size?: 'default' | 'sm' | 'lg';
  radius?: 'default' | 'sm' | 'lg' | 'full';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
  children: React.ReactNode;
  className?: string;
  loadingText?: string;
  classNames?: {
    container?: string;
    text?: string;
    icon?: string;
  };
}

export const Button = ({
  color = 'primary',
  variant = 'default',
  size = 'default',
  radius = 'default',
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
  const getContainerClasses = () => {
    let classes = 'flex-row items-center justify-center ';

    // Size classes
    if (size === 'sm') {
      classes += 'px-3 py-3 ';
    } else if (size === 'lg') {
      classes += 'px-6 py-7 ';
    } else {
      classes += 'px-5 py-5 ';
    }

    if (radius === 'sm') {
      classes += 'rounded-sm ';
    } else if (radius === 'full') {
      classes += 'rounded-full ';
    } else {
      classes += 'rounded-2xl ';
    }

    // Variant classes
    if (variant === 'default') {
      classes += 'bg-primary ';
      classes += disabled || isLoading ? 'opacity-80 ' : '';
    } else if (variant === 'outline') {
      classes += 'border !bg-transparent text-primary';
      classes += disabled || isLoading ? 'opacity-50 ' : '';
    } else if (variant === 'ghost') {
      classes += 'bg-transparent ';
      classes += disabled || isLoading ? 'opacity-50 ' : '';
    } else if (variant === 'destructive') {
      classes += 'bg-destructive border-destructive';
      classes += disabled || isLoading ? 'opacity-80 ' : '';
    } else if (variant === 'link') {
      classes += '!bg-transparent p-0 ';
    }

    // Color classes
    if (color === 'primary') {
      classes += 'bg-primary border-primary';
      classes += disabled || isLoading ? 'opacity-80 ' : '';
    } else if (color === 'destructive' && variant === 'outline') {
      classes += 'bg-transparent border-destructive';
    } else if (color === 'destructive') {
      classes += 'bg-destructive border-destructive';
      classes += disabled || isLoading ? 'opacity-80 ' : '';
    }

    return cn(classes, className, classNames?.container);
  };

  const getTextClasses = () => {
    let classes = '!font-semibold ';

    // Size classes
    if (size === 'sm') {
      classes += 'text-base ';
    } else if (size === 'lg') {
      classes += 'text-xl ';
    } else {
      classes += 'text-lg ';
    }

    // Variant classes
    if (variant == 'default') {
      classes += 'text-white ';
    } else if (variant == 'outline') {
      classes += '!text-primary ';
    } else if (variant == 'ghost') {
      classes += 'text-primary ';
    } else if (variant == 'destructive') {
      classes += ' ';
    } else if (variant == 'link') {
      classes += '!text-primary !bg-transparent underline ';
    }

    // Color classes
    if (color === 'primary') {
      classes += 'text-white';
    } else if (color === 'destructive' && variant === 'outline') {
      classes += 'text-destructive';
    }

    return cn(classes, classNames?.text);
  };

  return (
    <TouchableOpacity
      className={getContainerClasses()}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <View className="flex-row items-center justify-center">
          <ActivityIndicator
            size="small"
            color={
              variant === 'default' || variant === 'destructive'
                ? '#ffffff'
                : colors.primary
            }
            className="mr-2"
          />
          {loadingText && (
            <Text className={getTextClasses()}>
              {loadingText || 'Please wait...'}
            </Text>
          )}
        </View>
      ) : leftIcon ? (
        <View className={cn('mr-2', classNames?.icon)}>{leftIcon}</View>
      ) : null}

      {!isLoading && <Text className={getTextClasses()}>{children}</Text>}

      {rightIcon && !isLoading && (
        <View className={cn('ml-2', classNames?.icon)}>{rightIcon}</View>
      )}
    </TouchableOpacity>
  );
};
