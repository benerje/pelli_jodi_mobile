import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import { FormTextInput } from '@/components/forms/FormTextInput';
import { Screen } from '@/components/layout/Screen';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { radius, spacing, useTheme } from '@/theme';

import { usePartnerLogin } from '../api';
import { partnerLoginSchema, type PartnerLoginFormValues } from '../schemas';

export function PartnerLoginScreen() {
  const theme = useTheme();
  const login = usePartnerLogin();
  const [rememberMe, setRememberMe] = useState(true);
  const { control, handleSubmit } = useForm<PartnerLoginFormValues>({
    resolver: zodResolver(partnerLoginSchema),
    defaultValues: { identifier: '', password: '', rememberMe: true },
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate(
      { identifier: values.identifier, password: values.password, rememberMe },
      { onSuccess: () => router.replace('/partner') }
    );
  });

  return (
    <Screen scroll>
      <View style={styles.topRow}>
        <PJButton label="Back" variant="ghost" onPress={() => router.back()} />
        <Pressable accessibilityRole="link" onPress={() => router.replace('/login')} hitSlop={8}>
          <PJText variant="label" tone="primary">
            Member sign in
          </PJText>
        </Pressable>
      </View>

      <View style={styles.header}>
        <BrandLogoImage width={150} />
        <View style={[styles.badge, { backgroundColor: `${theme.colors.accent}26`, borderColor: `${theme.colors.accent}66` }]}>
          <PJText variant="caption" weight="bold" style={{ color: theme.dark ? theme.colors.accent : '#8A6100', letterSpacing: 1.2 }}>
            PARTNER PORTAL
          </PJText>
        </View>
        <PJText variant="h1" align="center">
          Partner sign in
        </PJText>
        <PJText variant="body" tone="secondary" align="center">
          Manage your matrimony business, publish profiles and respond to genuine enquiries.
        </PJText>
      </View>

      <PJCard elevated style={styles.card}>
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
          <FormTextInput
            control={control}
            name="password"
            label="Password"
            placeholder="Enter your password"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
            maxLength={128}
          />

          <Controller
            control={control}
            name="rememberMe"
            render={({ field: { value, onChange } }) => (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: value }}
                accessibilityLabel="Keep me signed in on this device"
                onPress={() => {
                  const next = !value;
                  onChange(next);
                  setRememberMe(next);
                }}
                style={styles.rememberRow}>
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: value ? theme.colors.primary : theme.colors.border,
                      backgroundColor: value ? theme.colors.primary : theme.colors.surface,
                    },
                  ]}>
                  {value ? <Check size={14} color={theme.colors.textOnPrimary} strokeWidth={3} /> : null}
                </View>
                <PJText variant="body" tone="secondary">
                  Keep me signed in on this device
                </PJText>
              </Pressable>
            )}
          />

          {login.isError ? <PJNotice tone="error" message={login.error.message} /> : null}

          <PJButton label="Sign in to Partner Portal" fullWidth loading={login.isPending} onPress={() => onSubmit()} />
          <PJButton
            label="Forgot password?"
            variant="ghost"
            fullWidth
            onPress={() => router.push('/partner/forgot-password')}
          />
        </View>

        <View style={[styles.footerBox, { backgroundColor: theme.colors.background }]}>
          <PJText variant="caption" tone="secondary" align="center">
            New to PelliJodi Partners?{' '}
            <PJText variant="caption" weight="semibold" tone="primary" onPress={() => router.push('/partner/register')}>
              Register your business
            </PJText>
          </PJText>
        </View>
      </PJCard>

      <PJText variant="caption" tone="secondary" align="center" style={styles.bottomNote}>
        Looking for your matchmaking account?{' '}
        <PJText variant="caption" weight="semibold" tone="primary" onPress={() => router.replace('/login')}>
          Member sign in
        </PJText>
      </PJText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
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
  card: {
    marginTop: spacing.lg,
  },
  form: {
    gap: spacing.md,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 40,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerBox: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  bottomNote: {
    marginTop: spacing.md,
  },
});
