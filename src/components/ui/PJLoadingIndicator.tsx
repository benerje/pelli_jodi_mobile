import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { spacing, useTheme } from '@/theme';

import { PJText } from './PJText';

export type PJLoadingIndicatorProps = {
  message?: string;
  /** Centres vertically within the parent screen. */
  fill?: boolean;
};

export function PJLoadingIndicator({ message, fill = true }: PJLoadingIndicatorProps) {
  const theme = useTheme();

  return (
    <View style={[styles.container, fill ? styles.fill : null]} accessibilityRole="progressbar" accessibilityLabel={message ?? 'Loading'}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      {message ? (
        <PJText variant="caption" tone="secondary" align="center">
          {message}
        </PJText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  fill: {
    flex: 1,
  },
});
