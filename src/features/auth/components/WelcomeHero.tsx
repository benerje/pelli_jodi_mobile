import { StyleSheet, View } from 'react-native';

import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { radius, spacing, useTheme } from '@/theme';

const FRAME_WIDTH = 220;
const FRAME_HEIGHT = 250;

/**
 * Decorative arch inspired by Indian temple silhouettes, drawn with plain views so it cannot be
 * clipped by SVG viewport or absolute-fill behaviour on Android.
 */
export function WelcomeHero() {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View
        pointerEvents="none"
        style={[
          styles.arch,
          {
            borderColor: theme.colors.accent,
            borderTopLeftRadius: FRAME_WIDTH / 2,
            borderTopRightRadius: FRAME_WIDTH / 2,
          },
        ]}
      />
      <View style={styles.mark}>
        <BrandLogoImage width={152} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: FRAME_WIDTH,
    height: FRAME_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: spacing.sm,
  },
  arch: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderTopLeftRadius: radius.pill,
    borderTopRightRadius: radius.pill,
  },
  mark: {
    marginBottom: spacing.xl,
  },
});
