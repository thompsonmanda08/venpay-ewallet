import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/colors';
import images from '@/constants/images';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  message: string;
  icon?: React.ReactNode;
  buttonLeftIcon?: React.ReactNode;
  buttonRightIcon?: React.ReactNode;
  buttonTitle?: string;
  onButtonPress?: () => void;
  classNames?: {
    buttonWrapper?: string;
    button?: string;
    wrapper?: string;
    title?: string;
    message?: string;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon,
  buttonTitle,
  onButtonPress,
  buttonLeftIcon,
  buttonRightIcon,
  classNames,
}) => {
  return (
    <View
      className={cn(
        'flex-1 items-center justify-center p-6',
        classNames?.wrapper,
      )}
    >
      {icon ? (
        <View className="mb-4">{icon}</View>
      ) : (
        <Image
          source={images.empty}
          className="w-full max-w-[180px] h-[100px] mb-2 opacity-85"
          resizeMode="contain"
        />
      )}
      <Text
        className={cn(
          'text-xl font-semibold text-foreground dark:text-dark-foreground mb-2 text-center',
          classNames?.title,
        )}
      >
        {title}
      </Text>
      <Text
        className={cn(
          'text-base text-foreground/60 dark:text-dark-foreground/60 text-center max-w-max',
          classNames?.message,
        )}
      >
        {message}
      </Text>
      {buttonTitle && onButtonPress && (
        <View
          className={cn(
            'flex items-center justify-center mt-4',
            classNames?.buttonWrapper,
          )}
        >
          <Button
            variant="default"
            color="primary"
            onPress={onButtonPress}
            leftIcon={buttonLeftIcon}
            rightIcon={buttonRightIcon}
            className={classNames?.button}
          >
            {buttonTitle}
          </Button>
        </View>
      )}
    </View>
  );
};
