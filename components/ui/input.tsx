import React, { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

import { cn } from '@/lib/utils';
import { useTheme } from '../providers/theme-provider';

type InputProps = TextInputProps & {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  classNames?: {
    wrapper?: string;
    inputWrapper?: string;
    input?: string;
    label?: string;
    hint?: string;
  };
};

export const Input = React.forwardRef<TextInput, InputProps>(
  (
    {
      label,
      hint,
      error,
      leftIcon,
      rightIcon,
      classNames,
      className,
      onFocus,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const { palette } = useTheme();
    const [focused, setFocused] = useState(false);

    return (
      <View className={cn('mb-4', classNames?.wrapper)}>
        {label ? (
          <Text
            className={cn(
              'mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground',
              classNames?.label,
            )}
          >
            {label}
          </Text>
        ) : null}
        <View
          className={cn(
            'flex-row items-center overflow-hidden rounded-2xl border bg-elevated dark:bg-dark-elevated',
            focused
              ? 'border-foreground/40 dark:border-dark-foreground/40'
              : 'border-border dark:border-dark-border',
            error ? 'border-destructive' : '',
            props.editable === false ? 'opacity-60' : '',
            classNames?.inputWrapper,
          )}
        >
          {leftIcon ? <View className="pl-4">{leftIcon}</View> : null}
          <TextInput
            ref={ref}
            className={cn(
              'flex-1 px-4 py-4 text-base text-foreground dark:text-dark-foreground',
              leftIcon ? 'pl-3' : '',
              rightIcon ? 'pr-3' : '',
              className,
              classNames?.input,
            )}
            style={{
              fontFamily: 'PlusJakartaSans_500Medium',
            }}
            placeholderTextColor={palette.subtleForeground}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            {...props}
          />
          {rightIcon ? <View className="pr-4">{rightIcon}</View> : null}
        </View>
        {error ? (
          <Text className="mt-2 text-xs font-medium text-destructive">{error}</Text>
        ) : hint ? (
          <Text
            className={cn(
              'mt-2 text-xs text-muted-foreground dark:text-dark-muted-foreground',
              classNames?.hint,
            )}
          >
            {hint}
          </Text>
        ) : null}
      </View>
    );
  },
);

Input.displayName = 'Input';
