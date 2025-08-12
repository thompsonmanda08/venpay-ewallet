import React from 'react';
import { View, ViewStyle } from 'react-native';
import { colors } from '@/constants/colors';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  className?: string;
  variant?: 'default' | 'gradient' | 'flat';
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = 16,
  variant = 'flat',
  className,
}) => {
  const getCardStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: 16,
      padding,
    };

    switch (variant) {
      case 'gradient':
        return {
          ...baseStyle,
          backgroundColor: colors.white,
          borderWidth: 1,
          borderColor: colors.gray[100],
        };
      case 'flat':
      default:
        return {
          ...baseStyle,
          backgroundColor: colors.white,
        };
    }
  };

  return (
    <View className={cn('', className)} style={[getCardStyle(), style]}>
      {children}
    </View>
  );
};
