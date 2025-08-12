import AsyncStorage from '@react-native-async-storage/async-storage';
import { Moon, SunDim } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { TouchableOpacity } from 'react-native';

import { useTheme } from '../providers/theme-provider';
import { cn } from '@/lib/utils';

export const ThemeSwitcher = ({ className }: { className?: string }) => {
  const { theme, toggleTheme } = useTheme();
  const [isDarkMode, setIsDarkMode] = useState(theme === 'dark');

  useEffect(() => {
    const storedTheme = AsyncStorage.getItem('theme') || theme || 'dark';
    setIsDarkMode(theme === 'dark');
  }, [theme]);

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      className={cn(
        'flex aspect-square items-center rounded-full bg-gray-50 p-3 dark:bg-gray-100/5',
        className
      )}>
      {isDarkMode ? (
        <SunDim
          size={24}
          color={theme === 'light' ? '#626262' : '#e7625d'}
          className="dark:text-white"
        />
      ) : (
        <Moon size={20} color={theme === 'light' ? '#626262' : '#e7625d'} />
      )}
    </TouchableOpacity>
  );
};
