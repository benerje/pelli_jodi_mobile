import { forwardRef, useState, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { layout, radius, spacing, useTheme } from '@/theme';

import { PJText } from './PJText';

export type PJTextInputProps = TextInputProps & {
  label: string;
  error?: string;
  helperText?: string;
};

export const PJTextInput = forwardRef<ComponentRef<typeof TextInput>, PJTextInputProps>(function PJTextInput(
  { label, error, helperText, editable = true, onFocus, onBlur, style, ...rest },
  ref
) {
  const theme = useTheme();
  const { colors } = theme;
  const [focused, setFocused] = useState(false);

  const borderColor = error ? colors.error : focused ? colors.primary : colors.border;
  const message = error ?? helperText;

  return (
    <View style={styles.container}>
      <PJText variant="label">{label}</PJText>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={colors.textSecondary}
        selectionColor={colors.primary}
        editable={editable}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          theme.typography.bodyLarge,
          {
            borderColor,
            backgroundColor: editable ? colors.surface : colors.surfaceElevated,
            color: editable ? colors.textPrimary : colors.textSecondary,
          },
          style,
        ]}
        {...rest}
      />
      {message ? (
        <PJText variant="caption" tone={error ? 'error' : 'secondary'}>
          {message}
        </PJText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  input: {
    minHeight: layout.textInputHeight,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
});
