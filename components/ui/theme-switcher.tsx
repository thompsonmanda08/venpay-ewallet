import { Moon, SunMedium } from 'lucide-react-native';
import React from 'react';
import { Pressable } from 'react-native';

import { useTheme } from '../providers/theme-provider';
import { cn } from '@/lib/utils';

interface ThemeSwitcherProps {
  className?: string;
  size?: number;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  className,
  size = 18,
}) => {
  const { isDark, toggleTheme, palette } = useTheme();
  return (
    <Pressable
      onPress={toggleTheme}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated',
        className,
      )}
      accessibilityRole="button"
      accessibilityLabel="Toggle theme"
    >
      {isDark ? (
        <SunMedium size={size} color={palette.foreground} />
      ) : (
        <Moon size={size} color={palette.foreground} />
      )}
    </Pressable>
  );
};
