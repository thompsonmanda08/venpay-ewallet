import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'nativewind';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { View } from 'react-native';

import { dark as darkTokens, light as lightTokens, colors } from '@/constants/colors';

type ThemeName = 'light' | 'dark';

type Palette = typeof lightTokens & {
  primary: string;
  primaryForeground: string;
  secondary: string;
  destructive: string;
  success: string;
  warning: string;
};

const buildPalette = (mode: ThemeName): Palette => {
  const base = mode === 'dark' ? darkTokens : lightTokens;
  return {
    ...base,
    primary: colors.primary,
    primaryForeground: '#FFF8F0',
    secondary: colors.secondary,
    destructive: colors.destructive,
    success: colors.success,
    warning: colors.warning,
  };
};

type ThemeValue = {
  theme: ThemeName;
  isDark: boolean;
  palette: Palette;
  toggleTheme: () => void;
  setTheme: (next: ThemeName) => void;
};

const ThemeContext = createContext<ThemeValue>({
  theme: 'light',
  isDark: false,
  palette: buildPalette('light'),
  toggleTheme: () => {},
  setTheme: () => {},
});

const STORAGE_KEY = 'zewallet:theme';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      const stored = (await AsyncStorage.getItem(STORAGE_KEY)) as ThemeName | null;
      if (stored === 'light' || stored === 'dark') {
        setColorScheme(stored);
      } else {
        setColorScheme('light');
      }
      setHydrated(true);
    })();
  }, [setColorScheme]);

  const theme: ThemeName = colorScheme === 'dark' ? 'dark' : 'light';

  const setTheme = async (next: ThemeName) => {
    setColorScheme(next);
    await AsyncStorage.setItem(STORAGE_KEY, next);
  };

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const value: ThemeValue = {
    theme,
    isDark: theme === 'dark',
    palette: buildPalette(theme),
    toggleTheme,
    setTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      <View
        className={theme === 'dark' ? 'dark flex-1 bg-dark-background' : 'flex-1 bg-background'}
      >
        {hydrated ? children : null}
      </View>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
