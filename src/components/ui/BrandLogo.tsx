import { Image } from 'expo-image';

import { BRAND } from '@/constants/brand';
import { useTheme } from '@/theme';

const lightWordmark = require('../../../assets/images/pellijodi-logo.png');
const darkWordmark = require('../../../assets/images/pellijodi-logo-dark.png');
const WORDMARK_ASPECT = 277 / 960;

export type BrandLogoImageProps = {
  width?: number;
};

/** Official PelliJodi logo artwork, with a light-on-dark variant for dark mode. */
export function BrandLogoImage({ width = 200 }: BrandLogoImageProps) {
  const theme = useTheme();

  return (
    <Image
      source={theme.dark ? darkWordmark : lightWordmark}
      style={{ width, height: width * WORDMARK_ASPECT }}
      contentFit="contain"
      transition={150}
      accessibilityRole="image"
      accessibilityLabel={`${BRAND.name} logo`}
    />
  );
}
