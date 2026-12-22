/** 8 dp spacing system. Use these tokens instead of raw numbers in components. */
export const spacing = {
  none: 0,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
} as const;

export const layout = {
  /** Standard horizontal screen padding. */
  screenPadding: 16,
  primaryButtonHeight: 52,
  textInputHeight: 54,
  minTouchTarget: 48,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
} as const;
