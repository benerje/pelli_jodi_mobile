import { StyleSheet, View } from 'react-native';

import { PJChoiceField } from '@/components/ui/PJChoiceField';
import { cmToFeetInches, feetInchesToCm, HEIGHT_FEET_VALUES, HEIGHT_INCH_VALUES } from '@/features/partner/utils/height';
import { spacing } from '@/theme';

type HeightFieldProps = {
  label?: string;
  value: string;
  onChange: (next: string) => void;
  optional?: boolean;
  required?: boolean;
  error?: string;
};

/**
 * Feet + inches picker. The API stores centimetres, so the selected feet/inches
 * are converted to whole centimetres before saving.
 */
export function HeightField({
  label = 'Height',
  value,
  onChange,
  optional = false,
  required = false,
  error,
}: HeightFieldProps) {
  const cm = value.trim() ? Number(value) : Number.NaN;
  const parts = Number.isFinite(cm) && cm > 0 ? cmToFeetInches(cm) : null;
  const feetValue = parts ? String(parts.feet) : '';
  const inchesValue = parts ? String(parts.inches) : '';

  const feetOptions = [
    ...(optional ? [{ value: '', label: 'Any' }] : []),
    ...HEIGHT_FEET_VALUES.map((feet) => ({ value: String(feet), label: `${feet}'` })),
  ];
  const inchesOptions = [
    ...(optional ? [{ value: '', label: 'Any' }] : []),
    ...HEIGHT_INCH_VALUES.map((inches) => ({ value: String(inches), label: `${inches}"` })),
  ];

  const handleFeet = (nextFeet: string) => {
    if (!nextFeet) {
      onChange('');
      return;
    }
    onChange(String(feetInchesToCm(Number(nextFeet), parts?.inches ?? 0)));
  };

  const handleInches = (nextInches: string) => {
    if (nextInches === '') {
      onChange('');
      return;
    }
    onChange(String(feetInchesToCm(parts?.feet ?? 5, Number(nextInches))));
  };

  return (
    <View style={styles.container}>
      <PJChoiceField
        label={`${label} — feet`}
        options={feetOptions}
        value={feetValue}
        onChange={(next) => handleFeet(String(next))}
        required={required}
        error={error}
      />
      <PJChoiceField
        label={`${label} — inches`}
        options={inchesOptions}
        value={inchesValue}
        onChange={(next) => handleInches(String(next))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
});
