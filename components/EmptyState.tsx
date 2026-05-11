import React from 'react';
import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { Button } from './ui/button';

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
    iconWrapper?: string;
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
        'items-center justify-center px-6 py-16',
        classNames?.wrapper,
      )}
    >
      {icon ? (
        <View
          className={cn(
            'mb-6 h-20 w-20 items-center justify-center rounded-full border border-border bg-surface dark:border-dark-border dark:bg-dark-surface',
            classNames?.iconWrapper,
          )}
        >
          {icon}
        </View>
      ) : null}
      <Text
        style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
        className={cn(
          'mb-2 text-2xl text-foreground dark:text-dark-foreground',
          classNames?.title,
        )}
      >
        {title}
      </Text>
      <Text
        style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
        className={cn(
          'max-w-[280px] text-center text-sm leading-6 text-muted-foreground dark:text-dark-muted-foreground',
          classNames?.message,
        )}
      >
        {message}
      </Text>
      {buttonTitle && onButtonPress ? (
        <View
          className={cn('mt-6 flex items-center justify-center', classNames?.buttonWrapper)}
        >
          <Button
            variant="primary"
            onPress={onButtonPress}
            leftIcon={buttonLeftIcon}
            rightIcon={buttonRightIcon}
            className={classNames?.button}
          >
            {buttonTitle}
          </Button>
        </View>
      ) : null}
    </View>
  );
};
