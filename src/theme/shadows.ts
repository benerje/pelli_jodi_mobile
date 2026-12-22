import type { ViewStyle } from 'react-native';

export type ShadowTokens = {
  card: ViewStyle;
  elevated: ViewStyle;
};

/** Dark mode relies on surface elevation rather than strong shadows. */
export function createShadows(dark: boolean): ShadowTokens {
  return {
    card: {
      shadowColor: '#241D29',
      shadowOpacity: dark ? 0.25 : 0.08,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
      elevation: dark ? 3 : 2,
    },
    elevated: {
      shadowColor: '#241D29',
      shadowOpacity: dark ? 0.35 : 0.12,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
      elevation: dark ? 8 : 6,
    },
  };
}
