import { Info } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { PJText } from '@/components/ui/PJText';
import { DEMO_OTP } from '@/services/api/auth';
import { radius, spacing, useTheme } from '@/theme';

/** Tells testers exactly how the demo sign-in works; no real SMS is sent. */
export function PreviewNotice() {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border }]}>
      <Info size={18} color={theme.colors.secondary} />
      <PJText variant="caption" tone="secondary" style={styles.text}>
        Demo build: no SMS is sent. Enter {DEMO_OTP} on the next screen to sign in on this device.
      </PJText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  text: {
    flex: 1,
  },
});
