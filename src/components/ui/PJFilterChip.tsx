import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { layout, radius, spacing, useTheme } from '@/theme';

import { PJText } from './PJText';

export type PJFilterChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: LucideIcon;
};

export function PJFilterChip({ label, selected = false, onPress, icon: Icon }: PJFilterChipProps) {
  const theme = useTheme();
  const { colors } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
        pressed ? { opacity: 0.85 } : null,
      ]}>
      {Icon ? <Icon size={layout.iconSm} color={selected ? colors.textOnPrimary : colors.primary} /> : null}
      <PJText variant="label" style={{ color: selected ? colors.textOnPrimary : colors.textPrimary }}>
        {label}
      </PJText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
});
