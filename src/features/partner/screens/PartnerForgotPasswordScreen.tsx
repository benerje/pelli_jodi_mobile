import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormTextInput } from '@/components/forms/FormTextInput';
import { Screen } from '@/components/layout/Screen';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJButton } from '@/components/ui/PJButton';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { radius, spacing, useTheme } from '@/theme';

import { forgotPartnerPassword, resetPartnerPassword } from '@/services/api/partner';
import { usePartnerLogin } from '../api';
import { partnerForgotPasswordSchema, type PartnerForgotPasswordFormValues } from '../schemas';

export function PartnerForgotPasswordScreen() {
  const theme = useTheme();
  const [codeSent, setCodeSent] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { control, getValues, handleSubmit, trigger } = useForm<PartnerForgotPasswordFormValues>({
    resolver: zodResolver(partnerForgotPasswordSchema),
    defaultValues: { identifier: '', code: '', newPassword: '', confirmPassword: '' },
  });

  const sendCode = async () => {
    setError(null);
    if (!(await trigger('identifier'))) return;
    const identifier = getValues('identifier');
    setSending(true);
    try {
      const data = await forgotPartnerPassword(identifier);
      setCodeSent(true);
      setNotice(data.message ?? 'If an account exists for that email or phone, a reset code has been sent.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send a reset code. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    setResetting(true);
    try {
      await resetPartnerPassword({
        identifier: values.identifier,
        code: values.code,
        new_password: values.newPassword,
        confirm_password: values.confirmPassword,
      });
      router.replace('/partner/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset your password. Please try again.');
    } finally {
      setResetting(false);
    }
  });

  return (
    <Screen scroll>
      <View style={styles.header}>
        <BrandLogoImage width={150} />
        <View style={[styles.badge, { backgroundColor: `${theme.colors.accent}26`, borderColor: `${theme.colors.accent}66` }]}>
          <PJText variant="caption" weight="bold" style={{ color: theme.dark ? theme.colors.accent : '#8A6100', letterSpacing: 1.2 }}>
            PARTNER PORTAL
          </PJText>
        </View>
        <PJText variant="h1" align="center">
          Reset your password
        </PJText>
        <PJText variant="body" tone="secondary" align="center">
          We will send a 6-digit code to your registered email or mobile number.
        </PJText>
      </View>

      <View style={styles.form}>
        <FormTextInput
          control={control}
          name="identifier"
          label="Email or mobile number"
          placeholder="bureau@example.com or 9876543210"
          autoCapitalize="none"
          autoComplete="username"
          textContentType="username"
          keyboardType="email-address"
          maxLength={254}
        />

        {codeSent ? (
          <PJNotice tone="success" message={notice ?? 'If an account exists for that email or phone, a reset code has been sent.'} />
        ) : null}

        {error ? <PJNotice tone="error" message={error} /> : null}

        {!codeSent ? (
          <PJButton label="Send reset code" fullWidth loading={sending} onPress={() => void sendCode()} />
        ) : (
          <>
            <FormTextInput control={control} name="code" label="Reset code" placeholder="6-digit code" keyboardType="number-pad" maxLength={6} />
            <FormTextInput control={control} name="newPassword" label="New password" placeholder="At least 8 characters" secureTextEntry maxLength={128} />
            <FormTextInput control={control} name="confirmPassword" label="Confirm password" placeholder="Re-enter your password" secureTextEntry maxLength={128} />
            <PJButton label="Reset password" fullWidth loading={resetting} onPress={() => onSubmit()} />
            <PJButton label="Send a new code" variant="ghost" fullWidth onPress={() => void sendCode()} />
          </>
        )}
      </View>

      <PJButton label="Back to partner sign in" variant="ghost" fullWidth onPress={() => router.replace('/partner/login')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  badge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
});
