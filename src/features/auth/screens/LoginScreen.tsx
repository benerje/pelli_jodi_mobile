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

import { useLogin } from '../api';
import { loginSchema, type LoginFormValues } from '../schemas';

export function LoginScreen() {
  const signIn = useSessionStore((state) => state.signIn);
  const login = useLogin();
  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const onSubmit = handleSubmit(({ identifier, password }) => {
    login.mutate(
      { identifier, password },
      {
        onSuccess: (result) => {
          signIn(identifier, { userId: result.userId, profileComplete: result.profileComplete });
          router.replace(result.profileId ? '/(tabs)' : '/create-profile');
        },
      }
    );
  });

  return (
    <Screen scroll>
      <View style={styles.header}>
        <BrandLogoImage width={180} />
        <PJText variant="body" tone="secondary" align="center">
          Sign in with your email or mobile number and password
        </PJText>
      </View>

      <View style={styles.form}>
        <FormTextInput
          control={control}
          name="identifier"
          label="Email or mobile number"
          placeholder="you@example.com or 9876543210"
          helperText="Use the email address or mobile number on your PelliJodi account."
          autoCapitalize="none"
          autoComplete="username"
          textContentType="username"
          maxLength={254}
        />
        <FormTextInput
          control={control}
          name="password"
          label="Password"
          placeholder="Your password"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          maxLength={128}
        />
        {login.isError ? (
          <PJText variant="caption" tone="error" accessibilityRole="alert">
            {login.error.message}
          </PJText>
        ) : null}
        <PJButton label="Sign in" fullWidth loading={login.isPending} onPress={() => onSubmit()} />
        <PJButton label="Forgot password?" variant="ghost" fullWidth onPress={() => router.push('/forgot-password')} />
      </View>

      <PJButton label="New to PelliJodi? Create a profile" variant="ghost" fullWidth onPress={() => router.push('/register')} />
      <PJButton label="Partner login" variant="ghost" fullWidth onPress={() => router.push('/partner/login')} />
      <PJButton label="Register your business" variant="ghost" fullWidth onPress={() => router.push('/partner/register')} />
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
