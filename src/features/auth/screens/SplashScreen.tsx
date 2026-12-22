import { useEffect } from 'react';

import { Screen } from '@/components/layout/Screen';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJText } from '@/components/ui/PJText';
import { BRAND } from '@/constants/brand';
import { spacing } from '@/theme';

export function SplashScreen({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onReady, 1500);
    return () => clearTimeout(timer);
  }, [onReady]);

  return (
    <Screen centered>
      <BrandLogoImage width={220} />
      <PJText variant="body" tone="secondary" align="center" style={styles.tagline}>
        {BRAND.tagline}
      </PJText>
      <PJLoadingIndicator fill={false} message="Preparing your matches" />
    </Screen>
  );
}

const styles = {
  tagline: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
} as const;
