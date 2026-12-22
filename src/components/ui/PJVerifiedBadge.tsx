import { BadgeCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { layout, useTheme } from '@/theme';

import { PJText } from './PJText';

export type PJVerifiedBadgeProps = {
  verified: boolean;
  showLabel?: boolean;
  size?: number;
};

/** Renders nothing for unverified profiles: never implies verification that has not happened. */
export function PJVerifiedBadge({ verified, showLabel = false, size = layout.iconSm + 2 }: PJVerifiedBadgeProps) {
  const theme = useTheme();

  if (!verified) {
    return null;
  }

  return (
    <View style={styles.container} accessibilityLabel="Verified profile" accessibilityRole="text">
      <BadgeCheck size={size} color={theme.colors.success} strokeWidth={2} />
      {showLabel ? (
        <PJText variant="caption" tone="success" weight="semibold">
          Verified
        </PJText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
