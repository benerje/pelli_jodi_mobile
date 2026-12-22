import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { NotoSansTelugu_400Regular } from '@expo-google-fonts/noto-sans-telugu/400Regular';
import { NotoSansTelugu_500Medium } from '@expo-google-fonts/noto-sans-telugu/500Medium';
import { NotoSansTelugu_600SemiBold } from '@expo-google-fonts/noto-sans-telugu/600SemiBold';
import { NotoSansTelugu_700Bold } from '@expo-google-fonts/noto-sans-telugu/700Bold';
import type { TextStyle } from 'react-native';

export const brandFontAssets = {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
  NotoSansTelugu_400Regular,
  NotoSansTelugu_500Medium,
  NotoSansTelugu_600SemiBold,
  NotoSansTelugu_700Bold,
};

type FontWeights = {
  regular: string;
  medium: string;
  semibold: string;
  bold: string;
  extraBold: string;
};

const latin: FontWeights = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extraBold: 'Manrope_800ExtraBold',
};

const telugu: FontWeights = {
  regular: 'NotoSansTelugu_400Regular',
  medium: 'NotoSansTelugu_500Medium',
  semibold: 'NotoSansTelugu_600SemiBold',
  bold: 'NotoSansTelugu_700Bold',
  extraBold: 'NotoSansTelugu_700Bold',
};

export const fontFamily = {
  ...latin,
  teluguRegular: telugu.regular,
  teluguSemibold: telugu.semibold,
} as const;

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'bodyLarge'
  | 'body'
  | 'label'
  | 'caption';

const scale: Record<TextVariant, { size: number; lineHeight: number; weight: keyof FontWeights }> = {
  display: { size: 32, lineHeight: 40, weight: 'extraBold' },
  h1: { size: 28, lineHeight: 36, weight: 'bold' },
  h2: { size: 24, lineHeight: 32, weight: 'bold' },
  h3: { size: 20, lineHeight: 28, weight: 'semibold' },
  h4: { size: 18, lineHeight: 26, weight: 'semibold' },
  bodyLarge: { size: 16, lineHeight: 24, weight: 'regular' },
  body: { size: 14, lineHeight: 21, weight: 'regular' },
  label: { size: 13, lineHeight: 18, weight: 'semibold' },
  caption: { size: 12, lineHeight: 17, weight: 'regular' },
};

export type TypographyTokens = Record<TextVariant, TextStyle>;

function buildTypography(fonts: FontWeights): TypographyTokens {
  return Object.fromEntries(
    Object.entries(scale).map(([variant, { size, lineHeight, weight }]) => [
      variant,
      { fontFamily: fonts[weight], fontSize: size, lineHeight },
    ])
  ) as TypographyTokens;
}

/** Manrope for English and Latin text. */
export const typography = buildTypography(latin);

/** Noto Sans Telugu for Telugu copy. */
export const teluguTypography = buildTypography(telugu);
