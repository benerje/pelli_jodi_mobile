import { Text, type TextProps, type TextStyle } from 'react-native';

import { fontFamily, useTheme, type TextVariant } from '@/theme';

export type PJTextTone = 'default' | 'secondary' | 'primary' | 'accent' | 'inverse' | 'success' | 'error';
export type PJTextWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extraBold';

export type PJTextProps = TextProps & {
  variant?: TextVariant;
  tone?: PJTextTone;
  align?: TextStyle['textAlign'];
  /** Overrides the variant's weight, for example semibold button labels. */
  weight?: PJTextWeight;
  /** Render with Noto Sans Telugu for Telugu copy. */
  telugu?: boolean;
};

export function PJText({ variant = 'body', tone = 'default', align, weight, telugu = false, style, ...rest }: PJTextProps) {
  const theme = useTheme();

  const toneColor: Record<PJTextTone, string> = {
    default: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    primary: theme.colors.primary,
    accent: theme.colors.accent,
    inverse: theme.colors.textOnPrimary,
    success: theme.colors.success,
    error: theme.colors.error,
  };

  const typeStyle = telugu ? theme.teluguTypography[variant] : theme.typography[variant];
  const weightOverride = weight
    ? { fontFamily: telugu ? (weight === 'regular' ? fontFamily.teluguRegular : fontFamily.teluguSemibold) : fontFamily[weight] }
    : null;

  return (
    <Text
      style={[typeStyle, weightOverride, { color: toneColor[tone] }, align ? { textAlign: align } : null, style]}
      {...rest}
    />
  );
}
