import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { FormTextInput } from '@/components/forms/FormTextInput';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJButton } from '@/components/ui/PJButton';
import { PJText } from '@/components/ui/PJText';
import { useSessionStore } from '@/store/sessionStore';
import { spacing } from '@/theme';

import { useRequestOtp } from '../api';
import { PreviewNotice } from '../components/PreviewNotice';
import { loginSchema, type LoginFormValues } from '../schemas';

export function LoginScreen() {
  const enterPreview = useSessionStore((state) => state.enterPreview);
  const requestOtp = useRequestOtp();
  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { mobileNumber: '' },
  });

  const onSubmit = handleSubmit(({ mobileNumber }) => {
    requestOtp.mutate(mobileNumber, {
      onSuccess: () => router.push({ pathname: '/otp', params: { phone: mobileNumber } }),
    });
  });

  return (
    <Screen scroll>
      <View style={styles.header}>
        <BrandLogoImage width={180} />
        <PJText variant="body" tone="secondary" align="center">
          Sign in with your mobile number and a one-time verification code
        </PJText>
      </View>

      <View style={styles.form}>
        <FormTextInput
          control={control}
          name="mobileNumber"
          label="Mobile number"
          placeholder="10-digit mobile number"
          helperText="Your mobile number is your PelliJodi account ID. No username or password."
          keyboardType="number-pad"
          maxLength={10}
          autoComplete="tel"
          textContentType="telephoneNumber"
        />
        {requestOtp.isError ? (
          <PJText variant="caption" tone="error" accessibilityRole="alert">
            Could not send the code. Please check your connection and try again.
          </PJText>
        ) : null}
        <PJButton label="Continue with OTP" fullWidth loading={requestOtp.isPending} onPress={() => onSubmit()} />
        <PreviewNotice />
        <PJButton
          label="Preview with sample profiles"
          variant="ghost"
          fullWidth
          onPress={() => {
            enterPreview();
            router.replace('/(tabs)');
          }}
        />
      </View>

      <PJButton label="New to PelliJodi? Create a profile" variant="ghost" fullWidth onPress={() => router.push('/register')} />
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
    marginTop: spacing.xxl,
    marginBottom: spacing.xl,
  },
});
