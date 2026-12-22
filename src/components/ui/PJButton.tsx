import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';

import { layout, radius, spacing, useTheme } from '@/theme';

import { PJText } from './PJText';

export type PJButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

export type PJButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: PJButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: LucideIcon;
};

export function PJButton({
  label,
  variant = 'primary',
  loading = false,
  fullWidth = false,
  icon: Icon,
  disabled,
  style,
  ...rest
}: PJButtonProps) {
  const theme = useTheme();
  const { colors } = theme;
  const isDisabled = disabled || loading;

  const variants: Record<PJButtonVariant, { container: ViewStyle; pressed: ViewStyle; color: string }> = {
    primary: {
      container: { backgroundColor: colors.primary },
      pressed: { backgroundColor: colors.primaryPressed },
      color: colors.textOnPrimary,
    },
    secondary: {
      container: { backgroundColor: colors.surfaceElevated },
      pressed: { backgroundColor: colors.border },
      color: colors.primary,
    },
    outline: {
      container: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary },
      pressed: { backgroundColor: colors.surfaceElevated },
      color: colors.primary,
    },
    ghost: {
      container: { backgroundColor: 'transparent' },
      pressed: { backgroundColor: colors.surfaceElevated },
      color: colors.primary,
    },
  };

  const current = variants[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={(state) => [
        styles.base,
        current.container,
        state.pressed && !isDisabled ? current.pressed : null,
        fullWidth ? styles.fullWidth : null,
        isDisabled ? styles.disabled : null,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={current.color} />
      ) : (
        <>
          {Icon ? <Icon size={layout.iconSm + 2} color={current.color} strokeWidth={2} /> : null}
          <PJText variant="bodyLarge" weight="semibold" style={[styles.label, { color: current.color }]}>
            {label}
          </PJText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.primaryButtonHeight,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    textAlign: 'center',
  },
});
