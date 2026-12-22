import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { FormTextInput } from '@/components/forms/FormTextInput';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJButton } from '@/components/ui/PJButton';
import { PJFilterChip } from '@/components/ui/PJFilterChip';
import { PJText } from '@/components/ui/PJText';
import { spacing } from '@/theme';

import { PreviewNotice } from '../components/PreviewNotice';
import { registrationSchema, type RegistrationFormValues } from '../schemas';

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
] as const;

const PROFILE_FOR = [
  { value: 'self', label: 'Myself' },
  { value: 'son', label: 'Son' },
  { value: 'daughter', label: 'Daughter' },
  { value: 'sibling', label: 'Sibling' },
  { value: 'relative', label: 'Relative' },
] as const;

export function RegisterScreen() {
  const { control, handleSubmit } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { fullName: '', mobileNumber: '', gender: undefined, profileFor: 'self' },
  });

  const onSubmit = handleSubmit(({ mobileNumber }) => {
    router.push({ pathname: '/otp', params: { phone: mobileNumber } });
  });

  return (
    <Screen scroll>
      <View style={styles.header}>
        <BrandLogoImage width={160} />
        <PJText variant="h2" align="center">
          Create your matrimonial profile
        </PJText>
      </View>

      <View style={styles.form}>
        <Controller
          control={control}
          name="profileFor"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <View style={styles.chipGroup}>
              <PJText variant="label">This profile is for</PJText>
              <View style={styles.chips}>
                {PROFILE_FOR.map((option) => (
                  <PJFilterChip
                    key={option.value}
                    label={option.label}
                    selected={value === option.value}
                    onPress={() => onChange(option.value)}
                  />
                ))}
              </View>
              {error ? <PJText variant="caption" tone="error">{error.message}</PJText> : null}
            </View>
          )}
        />

        <Controller
          control={control}
          name="gender"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <View style={styles.chipGroup}>
              <PJText variant="label">Gender</PJText>
              <View style={styles.chips}>
                {GENDERS.map((option) => (
                  <PJFilterChip
                    key={option.value}
                    label={option.label}
                    selected={value === option.value}
                    onPress={() => onChange(option.value)}
                  />
                ))}
              </View>
              {error ? <PJText variant="caption" tone="error">{error.message}</PJText> : null}
            </View>
          )}
        />

        <FormTextInput control={control} name="fullName" label="Full name" placeholder="As per government ID" autoCapitalize="words" />
        <FormTextInput
          control={control}
          name="mobileNumber"
          label="Mobile number"
          placeholder="10-digit mobile number"
          keyboardType="number-pad"
          maxLength={10}
        />

        <PJText variant="caption" tone="secondary">
          By continuing you agree to the PelliJodi terms and confirm the details belong to you or your family member with
          their consent.
        </PJText>

        <PJButton label="Verify mobile number" fullWidth onPress={() => onSubmit()} />
        <PreviewNotice />
      </View>

      <PJButton label="Already registered? Sign in" variant="ghost" fullWidth onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  chipGroup: {
    gap: spacing.xs,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
