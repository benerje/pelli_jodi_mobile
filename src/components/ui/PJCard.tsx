import { StyleSheet, View, type ViewProps } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';

export type PJCardProps = ViewProps & {
  padded?: boolean;
  elevated?: boolean;
};

export function PJCard({ padded = true, elevated = false, style, ...rest }: PJCardProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        elevated ? theme.shadows.elevated : theme.shadows.card,
        padded ? styles.padded : null,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
  },
  padded: {
    padding: spacing.md,
  },
});
