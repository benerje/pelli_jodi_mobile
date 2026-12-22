import * as SystemUI from 'expo-system-ui';
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useThemeStore } from '@/store/themeStore';

import { createTheme, type AppTheme, type ResolvedThemeMode } from './theme';

const ThemeContext = createContext<AppTheme>(createTheme('light'));

export function ThemeProvider({ children }: { children: ReactNode }) {
  const preference = useThemeStore((state) => state.mode);
  const systemScheme = useColorScheme();

  const resolvedMode: ResolvedThemeMode =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  const theme = useMemo(() => createTheme(resolvedMode), [resolvedMode]);

  useEffect(() => {
    // Keeps the native window background in sync during launch and theme changes.
    SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => {
      // Non-critical: the JS background colour still applies.
    });
  }, [theme.colors.background]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): AppTheme {
  return useContext(ThemeContext);
}
