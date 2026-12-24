import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormTextInput } from '@/components/forms/FormTextInput';
import { Screen } from '@/components/layout/Screen';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJButton } from '@/components/ui/PJButton';
import { PJFilterChip } from '@/components/ui/PJFilterChip';
import { PJText } from '@/components/ui/PJText';
import { useCreateMyProfile } from '@/services/queries';
import { useSessionStore } from '@/store/sessionStore';
import { spacing } from '@/theme';

import { useRegister } from '../api';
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
  const register = useRegister();
  const createProfile = useCreateMyProfile();
  const signIn = useSessionStore((state) => state.signIn);
  const [flowError, setFlowError] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { fullName: '', email: '', mobileNumber: '', password: '', gender: undefined, profileFor: 'self' },
  });

  const onSubmit = handleSubmit(({ fullName, email, mobileNumber, password, gender, profileFor }) => {
    setFlowError(null);
    register.mutate(
      { fullName, email, mobileNumber, password },
      {
        onSuccess: (result) => {
          signIn(email || mobileNumber, { userId: result.userId, profileComplete: true });
          // Enter the app immediately; the profile is created in the background and the
          // profile query is invalidated when it completes.
          router.replace('/(tabs)');
          createProfile.mutate({ fullName, gender, profileFor });
        },
        onError: (error) => setFlowError(error.message),
      }
    );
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
          autoComplete="tel"
          textContentType="telephoneNumber"
          maxLength={10}
        />
        <FormTextInput
          control={control}
          name="email"
          label="Email address"
          placeholder="you@example.com"
          helperText="Required for password resets."
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          maxLength={254}
        />
        <FormTextInput
          control={control}
          name="password"
          label="Password"
          placeholder="At least 8 characters"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          maxLength={128}
        />

        {flowError ? <PJText variant="caption" tone="error">{flowError}</PJText> : null}

        <PJText variant="caption" tone="secondary">
          By continuing you agree to the PelliJodi terms and confirm the details belong to you or your family member with
          their consent.
        </PJText>

        <PJButton
          label={register.isPending ? 'Creating your account…' : 'Create account'}
          fullWidth
          loading={register.isPending}
          disabled={register.isPending}
          onPress={() => onSubmit()}
        />
      </View>

      <PJButton label="Already registered? Sign in" variant="ghost" fullWidth onPress={() => router.replace('/login')} />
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
