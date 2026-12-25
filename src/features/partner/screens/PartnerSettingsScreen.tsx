import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
import { useEffect } from 'react';

import { Screen } from '@/components/layout/Screen';
import { FormTextInput } from '@/components/forms/FormTextInput';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { usePartnerSettings, useUpdatePartnerSettings, useChangePartnerPassword, useLogoutPartnerAll, usePartnerLogout } from '@/features/partner/api';
import { partnerSettingsSchema, partnerChangePasswordSchema, type PartnerSettingsFormValues, type PartnerChangePasswordFormValues } from '@/features/partner/schemas';
import { usePartnerStore } from '@/store/partnerStore';
import { spacing, useTheme } from '@/theme';
import { router } from 'expo-router';

export function PartnerSettingsScreen() {
  const theme = useTheme();
  const partner = usePartnerStore((state) => state.partner);
  const settings = usePartnerSettings();
  const update = useUpdatePartnerSettings();
  const changePassword = useChangePartnerPassword();
  const logoutAll = useLogoutPartnerAll();
  const logout = usePartnerLogout();
  const setPartner = usePartnerStore((state) => state.setPartner);

  const [accountNotice, setAccountNotice] = useState<{ tone: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [passwordNotice, setPasswordNotice] = useState<{ tone: 'success' | 'error' | 'info'; message: string } | null>(null);

  const accountForm = useForm<PartnerSettingsFormValues>({
    resolver: zodResolver(partnerSettingsSchema),
    defaultValues: { ownerName: '', email: '', mobile: '' },
  });

  const passwordForm = useForm<PartnerChangePasswordFormValues>({
    resolver: zodResolver(partnerChangePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (settings.data) {
      accountForm.reset({
        ownerName: settings.data.owner_name,
        email: settings.data.email,
        mobile: settings.data.mobile,
      });
    }
  }, [settings.data, accountForm]);

  const onAccountSubmit = accountForm.handleSubmit(async (values) => {
    setAccountNotice(null);
    try {
      const updated = await update.mutateAsync({
        owner_name: values.ownerName,
        email: values.email,
        mobile: values.mobile,
      });
      setPartner(updated);
      setAccountNotice({ tone: 'success', message: 'Account details updated.' });
    } catch (error) {
      setAccountNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Could not update account.' });
    }
  });

  const onPasswordSubmit = passwordForm.handleSubmit(async (values) => {
    setPasswordNotice(null);
    try {
      await changePassword.mutateAsync({
        current_password: values.currentPassword,
        new_password: values.newPassword,
        confirm_password: values.confirmPassword,
      });
      passwordForm.reset();
      setPasswordNotice({ tone: 'success', message: 'Password changed successfully.' });
    } catch (error) {
      setPasswordNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Could not change password.' });
    }
  });

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <PJText variant="h1">Partner Settings</PJText>
        <PJText variant="body" tone="secondary">
          Manage your account details, password and sessions.
        </PJText>
      </View>

      <PJCard padded elevated style={styles.section}>
        <PJText variant="h3">Account details</PJText>
        {settings.isPending ? (
          <PJText variant="body" tone="secondary">
            Loading account…
          </PJText>
        ) : (
          <View style={styles.form}>
            <FormTextInput control={accountForm.control} name="ownerName" label="Owner name" maxLength={120} />
            <FormTextInput control={accountForm.control} name="email" label="Email" keyboardType="email-address" maxLength={254} />
            <FormTextInput control={accountForm.control} name="mobile" label="Mobile number" keyboardType="number-pad" maxLength={20} />
            {accountNotice ? <PJNotice tone={accountNotice.tone} message={accountNotice.message} onDismiss={() => setAccountNotice(null)} /> : null}
            {update.isError ? <PJNotice tone="error" message={update.error.message} /> : null}
            <PJButton label="Save account details" fullWidth loading={update.isPending} onPress={() => onAccountSubmit()} />
          </View>
        )}
      </PJCard>

      <PJCard padded elevated style={styles.section}>
        <PJText variant="h3">Change password</PJText>
        <View style={styles.form}>
          <FormTextInput control={passwordForm.control} name="currentPassword" label="Current password" secureTextEntry maxLength={128} />
          <FormTextInput control={passwordForm.control} name="newPassword" label="New password" secureTextEntry maxLength={128} />
          <FormTextInput control={passwordForm.control} name="confirmPassword" label="Confirm new password" secureTextEntry maxLength={128} />
          {passwordNotice ? <PJNotice tone={passwordNotice.tone} message={passwordNotice.message} onDismiss={() => setPasswordNotice(null)} /> : null}
          {changePassword.isError ? <PJNotice tone="error" message={changePassword.error.message} /> : null}
          <PJButton label="Change password" fullWidth loading={changePassword.isPending} onPress={() => onPasswordSubmit()} />
        </View>
      </PJCard>

      <PJCard padded elevated style={styles.section}>
        <PJText variant="h3">Session management</PJText>
        <PJText variant="body" tone="secondary">
          Sign out of every device where your partner account is active.
        </PJText>
        <PJButton
          label="Sign out everywhere"
          variant="outline"
          fullWidth
          loading={logoutAll.isPending}
          onPress={() => {
            Alert.alert('Sign out everywhere?', 'All partner sessions will be ended.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Sign out',
                style: 'destructive',
                onPress: () => {
                  logoutAll.mutate(undefined, {
                    onSuccess: () => router.replace('/partner/login'),
                    onError: (error) =>
                      setAccountNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Could not sign out.' }),
                  });
                },
              },
            ]);
          }}
        />
      </PJCard>

      <PJButton
        label="Sign out"
        variant="ghost"
        fullWidth
        loading={logout.isPending}
        onPress={() => {
          logout.mutate(undefined, {
            onSuccess: () => router.replace('/partner/login'),
          });
        }}
      />

      <PJText variant="caption" tone="secondary" align="center" style={styles.note}>
        Signed in as {partner?.email || partner?.mobile}
      </PJText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  section: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  form: {
    gap: spacing.md,
  },
  note: {
    marginTop: spacing.md,
  },
});
