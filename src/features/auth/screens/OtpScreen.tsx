import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { FormTextInput } from '@/components/forms/FormTextInput';
import { PJButton } from '@/components/ui/PJButton';
import { PJText } from '@/components/ui/PJText';
import { useSessionStore } from '@/store/sessionStore';
import { spacing } from '@/theme';

import { useRequestOtp, useVerifyOtp } from '../api';
import { PreviewNotice } from '../components/PreviewNotice';
import { otpSchema, type OtpFormValues } from '../schemas';

const RESEND_SECONDS = 30;

function maskMobileNumber(mobileNumber: string): string {
  if (mobileNumber.length !== 10) {
    return mobileNumber;
  }
  return `+91 ••• ••• ${mobileNumber.slice(-4)}`;
}

export function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  const mobileNumber = phone ?? '';
  const signIn = useSessionStore((state) => state.signIn);
  const verifyOtp = useVerifyOtp();
  const requestOtp = useRequestOtp();
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);

  const { control, handleSubmit } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: '' },
  });

  const code = useWatch({ control, name: 'code' });

  useEffect(() => {
    const timer = setInterval(() => {
      setResendIn((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const verify = handleSubmit(({ code: submittedCode }) => {
    verifyOtp.mutate(
      { mobileNumber, code: submittedCode },
      {
        onSuccess: () => {
          signIn(mobileNumber);
          router.replace('/(tabs)');
        },
      }
    );
  });

  // Verify automatically as soon as all six digits are entered.
  useEffect(() => {
    if (code?.length === 6 && !verifyOtp.isPending) {
      void verify();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const resend = () => {
    requestOtp.mutate(mobileNumber, {
      onSuccess: () => setResendIn(RESEND_SECONDS),
    });
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <PJText variant="h1">Verify your number</PJText>
        <PJText variant="body" tone="secondary">
          Enter the 6-digit code sent to {maskMobileNumber(mobileNumber)}.
        </PJText>
      </View>

      <View style={styles.form}>
        <FormTextInput
          control={control}
          name="code"
          label="Verification code"
          placeholder="••••••"
          keyboardType="number-pad"
          maxLength={6}
          autoFocus
          textContentType="oneTimeCode"
        />

        {verifyOtp.isError ? (
          <PJText variant="caption" tone="error" accessibilityRole="alert">
            {verifyOtp.error.message}
          </PJText>
        ) : null}

        <PJButton label="Verify and continue" fullWidth loading={verifyOtp.isPending} onPress={() => verify()} />

        <PJButton
          label={resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
          variant="ghost"
          fullWidth
          disabled={resendIn > 0 || requestOtp.isPending}
          loading={requestOtp.isPending}
          onPress={resend}
        />

        <PreviewNotice />
        <PJButton label="Change mobile number" variant="ghost" fullWidth onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});
