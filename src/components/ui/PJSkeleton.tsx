import { useEffect } from 'react';
import {
  Animated,
  Easing,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { radius, useTheme } from '@/theme';

/**
 * One shared pulse for every skeleton on screen: a single native-driver animation instead of
 * dozens of independent loops.
 */
const pulse = new Animated.Value(0.45);
let animationStarted = false;

function ensurePulse() {
  if (animationStarted) return;
  animationStarted = true;
  Animated.loop(
    Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 750, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.45, duration: 750, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ])
  ).start();
}

export type PJSkeletonProps = {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
};

/** Decorative placeholder shaped like the content that is loading. */
export function PJSkeleton({ width = '100%', height = 14, borderRadius = radius.sm, style }: PJSkeletonProps) {
  const theme = useTheme();
  useEffect(() => {
    ensurePulse();
  }, []);
  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        { width, height, borderRadius, backgroundColor: theme.colors.surfaceElevated, opacity: pulse },
        style,
      ]}
    />
  );
}

export function PJSkeletonCircle({ size }: { size: number }) {
  return <PJSkeleton width={size} height={size} borderRadius={size / 2} />;
}
