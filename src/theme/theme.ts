import { darkColors, lightColors, type ThemeColors } from './colors';
import { radius } from './radius';
import { createShadows, type ShadowTokens } from './shadows';
import { layout, spacing } from './spacing';
import { teluguTypography, typography, type TypographyTokens } from './typography';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedThemeMode = 'light' | 'dark';

export type AppTheme = {
  dark: boolean;
  mode: ResolvedThemeMode;
  colors: ThemeColors;
  spacing: typeof spacing;
  layout: typeof layout;
  radius: typeof radius;
  typography: TypographyTokens;
  teluguTypography: TypographyTokens;
  shadows: ShadowTokens;
};

export function createTheme(mode: ResolvedThemeMode): AppTheme {
  const dark = mode === 'dark';

  return {
    dark,
    mode,
    colors: dark ? darkColors : lightColors,
    spacing,
    layout,
    radius,
    typography,
    teluguTypography,
    shadows: createShadows(dark),
  };
}
