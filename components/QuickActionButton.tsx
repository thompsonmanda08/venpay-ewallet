import { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/components/providers/theme-provider';
import { cn } from '@/lib/utils';

interface QuickActionButtonProps {
  // Preferred API
  label?: string;
  Icon?: LucideIcon;
  // Legacy alias (kept for non-migrated callers)
  title?: string;
  icon?: LucideIcon;
  onPress: () => void;
  emphasis?: 'primary' | 'neutral';
  className?: string;
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  label,
  Icon,
  title,
  icon,
  onPress,
  emphasis = 'neutral',
  className,
}) => {
  const { palette } = useTheme();
  const isPrimary = emphasis === 'primary';
  const IconComponent = (Icon || icon)!;
  const text = label ?? title ?? '';

  return (
    <Pressable
      onPress={onPress}
      className={cn(
        'flex-1 items-center justify-center rounded-3xl py-5',
        isPrimary
          ? 'bg-foreground dark:bg-dark-foreground'
          : 'border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated',
        className,
      )}
      style={({ pressed }) => ({
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View
        className={cn(
          'mb-2 h-9 w-9 items-center justify-center rounded-2xl',
          isPrimary
            ? 'bg-background/15 dark:bg-dark-background/20'
            : 'bg-primary-50 dark:bg-primary-900/30',
        )}
      >
        <IconComponent
          size={18}
          color={isPrimary ? palette.background : palette.primary}
        />
      </View>
      <Text
        style={{
          fontFamily: 'PlusJakartaSans_600SemiBold',
          letterSpacing: 0.2,
          color: isPrimary ? palette.background : palette.foreground,
        }}
        className="text-xs"
      >
        {text}
      </Text>
    </Pressable>
  );
};
