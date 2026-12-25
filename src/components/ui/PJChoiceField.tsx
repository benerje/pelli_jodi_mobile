import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { layout, radius, spacing, useTheme } from '@/theme';

import { PJText } from './PJText';

export type PJChoiceOption = { value: string; label: string };

type PJChoiceFieldProps<T extends string | string[]> = {
  label: string;
  options: readonly PJChoiceOption[];
  value: T;
  onChange: (next: T) => void;
  multiple?: boolean;
  error?: string;
  helperText?: string;
  required?: boolean;
};

/** Chip-based select / multi-select field for forms (no native picker dependency). */
export function PJChoiceField({
  label,
  options,
  value,
  onChange,
  multiple = false,
  error,
  helperText,
  required = false,
}: {
  label: string;
  options: readonly PJChoiceOption[];
  value: string | string[];
  onChange: (next: string | string[]) => void;
  multiple?: boolean;
  error?: string;
  helperText?: string;
  required?: boolean;
}) {
  const theme = useTheme();
  const { colors } = theme;
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

  const toggle = (optionValue: string) => {
    if (multiple) {
      const current = selectedValues;
      const next = current.includes(optionValue)
        ? current.filter((item) => item !== optionValue)
        : [...current, optionValue];
      onChange(next);
    } else {
      onChange(optionValue);
    }
  };

  const message = error ?? helperText;

  return (
    <View style={styles.container}>
      <PJText variant="label">
        {label}
        {required ? <PJText variant="label" tone="error"> *</PJText> : null}
      </PJText>
      <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => {
          const selected = selectedValues.includes(option.value);
          return (
            <Pressable
              key={option.value}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityLabel={option.label}
              accessibilityState={multiple ? { checked: selected } : { selected }}
              onPress={() => toggle(option.value)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: selected ? colors.primary : colors.surface,
                  borderColor: selected ? colors.primary : colors.border,
                },
                pressed ? { opacity: 0.85 } : null,
                error ? { borderColor: selected ? colors.primary : colors.error } : null,
              ]}>
              {selected && multiple ? (
                <Check size={14} color={colors.textOnPrimary} strokeWidth={2.5} />
              ) : null}
              <PJText
                variant="label"
                numberOfLines={1}
                style={{ color: selected ? colors.textOnPrimary : colors.textPrimary }}>
                {option.label}
              </PJText>
            </Pressable>
          );
        })}
      </View>
      {message ? (
        <PJText variant="caption" tone={error ? 'error' : 'secondary'}>
          {message}
        </PJText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    maxWidth: '100%',
  },
});
