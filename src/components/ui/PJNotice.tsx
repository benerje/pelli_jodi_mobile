import { AlertCircle, CheckCircle2, Info, TriangleAlert, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { layout, radius, spacing, useTheme } from '@/theme';

import { PJText } from './PJText';

export type PJNoticeTone = 'info' | 'success' | 'warning' | 'error';

export type PJNoticeProps = {
  tone?: PJNoticeTone;
  message: string;
  onDismiss?: () => void;
  style?: object;
};

/** Inline status banner used for form errors, success confirmations and save feedback. */
export function PJNotice({ tone = 'info', message, onDismiss, style }: PJNoticeProps) {
  const theme = useTheme();
  const { colors } = theme;

  const palette: Record<PJNoticeTone, { color: string; icon: LucideIcon }> = {
    info: { color: colors.primary, icon: Info },
    success: { color: colors.success, icon: CheckCircle2 },
    warning: { color: theme.dark ? '#FBBF24' : '#B45309', icon: TriangleAlert },
    error: { color: colors.error, icon: AlertCircle },
  };
  const { color, icon: Icon } = palette[tone];

  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : 'text'}
      style={[styles.container, { borderColor: `${color}55`, backgroundColor: `${color}14` }, style]}>
      <Icon size={layout.iconSm + 2} color={color} strokeWidth={2} />
      <PJText variant="caption" style={[styles.message, { color: theme.colors.textPrimary }]}>
        {message}
      </PJText>
      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss message"
          onPress={onDismiss}
          hitSlop={10}
          style={styles.dismiss}>
          <PJText variant="caption" weight="semibold" style={{ color }}>
            Dismiss
          </PJText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  message: {
    flex: 1,
    lineHeight: 18,
  },
  dismiss: {
    minHeight: 24,
    justifyContent: 'center',
  },
});
