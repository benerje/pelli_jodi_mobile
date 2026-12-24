import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormTextInput } from '@/components/forms/FormTextInput';
import { Screen } from '@/components/layout/Screen';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJText } from '@/components/ui/PJText';
import { spacing, useTheme } from '@/theme';

import { useForgotPassword, useResetPassword } from '../api';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../schemas';

export function ForgotPasswordScreen() {
  const theme = useTheme();
  const forgot = useForgotPassword();
  const reset = useResetPassword();
  const [codeSent, setCodeSent] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { control, getValues, handleSubmit, trigger } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { identifier: '', code: '', newPassword: '' },
  });

  const sendCode = async () => {
    if (!(await trigger('identifier'))) return;
    forgot.mutate(getValues('identifier'), {
      onSuccess: (data) => {
        setCodeSent(true);
        setNotice(data.message);
      },
    });
  };

  const onSubmit = handleSubmit(({ identifier, code, newPassword }) => {
    reset.mutate(
      { identifier, code, newPassword },
      { onSuccess: () => router.replace('/login') }
    );
  });

  return (
    <Screen scroll>
      <View style={styles.header}>
        <BrandLogoImage width={160} />
        <PJText variant="h2" align="center">
          Reset your password
        </PJText>
        <PJText variant="body" tone="secondary" align="center">
          We will send a 6-digit code to your email address or mobile number.
        </PJText>
      </View>

      <View style={styles.form}>
        <FormTextInput
          control={control}
          name="identifier"
          label="Email or mobile number"
          placeholder="you@example.com or 9876543210"
          autoCapitalize="none"
          autoComplete="username"
          textContentType="username"
          maxLength={254}
        />

        {codeSent ? (
          <PJCard style={[styles.notice, { borderColor: theme.colors.accent }]}>
            <PJText variant="body" tone="secondary">
              {notice ?? 'If an account exists for that email or phone, a reset code has been sent.'}
            </PJText>
          </PJCard>
        ) : null}

        {forgot.isError ? (
          <PJText variant="caption" tone="error" accessibilityRole="alert">
            {forgot.error.message}
          </PJText>
        ) : null}

        {!codeSent ? (
          <PJButton
            label="Send reset code"
            fullWidth
            loading={forgot.isPending}
            onPress={() => void sendCode()}
          />
        ) : (
          <>
            <FormTextInput
              control={control}
              name="code"
              label="Reset code"
              placeholder="6-digit code"
              keyboardType="number-pad"
              maxLength={6}
            />
            <FormTextInput
              control={control}
              name="newPassword"
              label="New password"
              placeholder="At least 8 characters"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              maxLength={128}
            />
            {reset.isError ? (
              <PJText variant="caption" tone="error" accessibilityRole="alert">
                {reset.error.message}
              </PJText>
            ) : null}
            <PJButton
              label={reset.isPending ? 'Resetting…' : 'Reset password'}
              fullWidth
              loading={reset.isPending}
              disabled={reset.isPending}
              onPress={() => onSubmit()}
            />
            <PJButton label="Send a new code" variant="ghost" fullWidth onPress={() => void sendCode()} />
          </>
        )}
      </View>

      <PJButton label="Back to sign in" variant="ghost" fullWidth onPress={() => router.replace('/login')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  notice: {
    gap: spacing.xs,
  },
});
