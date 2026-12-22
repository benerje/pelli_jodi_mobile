import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';

import { PJButton } from './PJButton';
import { PJText } from './PJText';

export type PJEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'default' | 'error';
};

export function PJEmptyState({ icon: Icon, title, description, actionLabel, onAction, tone = 'default' }: PJEmptyStateProps) {
  const theme = useTheme();
  const iconColor = tone === 'error' ? theme.colors.error : theme.colors.primary;

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border }]}>
        <Icon size={28} color={iconColor} strokeWidth={1.75} />
      </View>
      <PJText variant="h3" align="center">
        {title}
      </PJText>
      {description ? (
        <PJText variant="body" tone="secondary" align="center">
          {description}
        </PJText>
      ) : null}
      {actionLabel && onAction ? (
        <PJButton label={actionLabel} variant="outline" onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  action: {
    marginTop: spacing.sm,
  },
});
