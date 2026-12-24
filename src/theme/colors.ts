export const lightColors = {
  background: '#FBF8FC',
  surface: '#FFFFFF',
  surfaceElevated: '#F5EFF7',
  primarySoft: '#EADCF1',
  primary: '#49264F',
  primaryPressed: '#351B3B',
  secondary: '#79527F',
  accent: '#D6B36A',
  textPrimary: '#241D29',
  textSecondary: '#655B68',
  textOnPrimary: '#FFFFFF',
  border: '#E8DFEA',
  success: '#247A55',
  error: '#B32646',
  overlay: 'rgba(36, 29, 41, 0.45)',
} as const;

export const darkColors = {
  background: '#17121B',
  surface: '#251C29',
  surfaceElevated: '#302436',
  primarySoft: '#3D2C46',
  primary: '#C5A9CE',
  primaryPressed: '#D6B6DC',
  secondary: '#B99BC0',
  accent: '#E8C77F',
  textPrimary: '#F7EFF9',
  textSecondary: '#C7BACB',
  textOnPrimary: '#241D29',
  border: '#44374A',
  success: '#72C99A',
  error: '#FF8CA5',
  overlay: 'rgba(0, 0, 0, 0.6)',
} as const;

export type ThemeColors = {
  [K in keyof typeof lightColors]: string;
};
