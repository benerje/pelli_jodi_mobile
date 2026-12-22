import { Pressable, StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { PJText } from './PJText';

export type PJSectionHeaderProps = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function PJSectionHeader({ title, subtitle, actionLabel, onAction }: PJSectionHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.text}>
        <PJText variant="h3">{title}</PJText>
        {subtitle ? (
          <PJText variant="caption" tone="secondary">
            {subtitle}
          </PJText>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          hitSlop={8}
          style={styles.action}>
          <PJText variant="label" tone="primary">
            {actionLabel}
          </PJText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  action: {
    minHeight: 44,
    justifyContent: 'center',
  },
});
