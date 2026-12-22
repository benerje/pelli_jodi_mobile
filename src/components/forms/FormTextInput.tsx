import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { PJTextInput, type PJTextInputProps } from '@/components/ui/PJTextInput';

export type FormTextInputProps<T extends FieldValues> = Omit<PJTextInputProps, 'value' | 'onChangeText' | 'onBlur'> & {
  control: Control<T>;
  name: FieldPath<T>;
};

/** Connects PJTextInput to React Hook Form so validation lives in Zod schemas, not in screens. */
export function FormTextInput<T extends FieldValues>({ control, name, ...inputProps }: FormTextInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <PJTextInput
          {...inputProps}
          value={typeof value === 'string' ? value : ''}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message}
        />
      )}
    />
  );
}
