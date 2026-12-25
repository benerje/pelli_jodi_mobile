import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import { FormTextInput } from '@/components/forms/FormTextInput';
import { Screen } from '@/components/layout/Screen';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJButton } from '@/components/ui/PJButton';
import { PJChoiceField } from '@/components/ui/PJChoiceField';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { radius, spacing, useTheme } from '@/theme';

import { usePartnerRegister } from '../api';
import { BUSINESS_TYPES, uploadPartnerLogo } from '@/services/api/partner';
import { usePartnerStore } from '@/store/partnerStore';
import { partnerRegisterSchema, type PartnerRegisterFormValues } from '../schemas';

export function PartnerRegisterScreen() {
  const theme = useTheme();
  const register = usePartnerRegister();
  const setPartner = usePartnerStore((state) => state.setPartner);
  const [logoAsset, setLogoAsset] = useState<{ uri: string } | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [flowError, setFlowError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { control, handleSubmit } = useForm<PartnerRegisterFormValues>({
    resolver: zodResolver(partnerRegisterSchema),
    defaultValues: {
      businessName: '',
      ownerName: '',
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
      businessLocation: '',
      businessType: 'marriage_bureau',
      termsAccepted: false,
    },
  });

  const pickLogo = async () => {
    setLogoError(null);
    const permission = await (async () => {
      const { default: ImagePicker } = await import('expo-image-picker');
      return ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
    if (!permission.granted) {
      setLogoError('Photo library permission was denied. You can add the logo later from Business Profile.');
      return;
    }
    const result = await (async () => {
      const ImagePicker = await import('expo-image-picker');
      return ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
    })();
    if (result.canceled || result.assets.length === 0) return;
    const asset = result.assets[0];
    if (!asset) return;
    setLogoAsset({ uri: asset.uri });
  };

  const removeLogo = () => {
    setLogoAsset(null);
    setLogoError(null);
  };

  const onSubmit = handleSubmit(async (values) => {
    setFlowError(null);
    setBusy(true);
    try {
      const result = await register.mutateAsync({
        business_name: values.businessName,
        owner_name: values.ownerName,
        email: values.email,
        mobile: values.mobile,
        password: values.password,
        confirm_password: values.confirmPassword,
        business_location: values.businessLocation,
        business_type: values.businessType,
        terms_accepted: values.termsAccepted,
      });

      // Upload the chosen logo now that the partner account exists. Failures are non-fatal
      // because the logo can be added later from the Business Profile screen.
      if (logoAsset) {
        try {
          const updated = await uploadPartnerLogo({ uri: logoAsset.uri, fileName: null, mimeType: null });
          setPartner(updated);
        } catch (error) {
          setFlowError(error instanceof Error ? error.message : 'Business created, but the logo could not be uploaded.');
        }
      } else {
        setPartner(result.partner);
      }
      router.replace('/partner');
    } catch (error) {
      setFlowError(error instanceof Error ? error.message : 'Could not create your partner account.');
    } finally {
      setBusy(false);
    }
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
            PARTNER REGISTRATION
          </PJText>
        </View>
        <PJText variant="h1" align="center">
          Register your business
        </PJText>
        <PJText variant="body" tone="secondary" align="center">
          Create a partner account to publish profiles and grow your business on PelliJodi.
        </PJText>
      </View>

      <View style={styles.form}>
        <FormTextInput control={control} name="businessName" label="Business name" placeholder="e.g. Sai Matchmaking Agency" maxLength={160} />
        <FormTextInput control={control} name="ownerName" label="Owner name" placeholder="e.g. Sai Priya" maxLength={120} />
        <FormTextInput
          control={control}
          name="email"
          label="Email"
          placeholder="bureau@example.com"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          maxLength={254}
        />
        <FormTextInput
          control={control}
          name="mobile"
          label="Mobile number"
          placeholder="9876543210"
          keyboardType="number-pad"
          maxLength={20}
        />
        <FormTextInput control={control} name="password" label="Password" placeholder="At least 8 characters" secureTextEntry maxLength={128} />
        <FormTextInput control={control} name="confirmPassword" label="Confirm password" placeholder="Re-enter your password" secureTextEntry maxLength={128} />
        <FormTextInput control={control} name="businessLocation" label="Business location" placeholder="e.g. Hyderabad, Telangana" maxLength={160} />

        <Controller
          control={control}
          name="businessType"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <PJChoiceField
              label="Business type"
              required
              options={BUSINESS_TYPES.map((item) => ({ value: item.value, label: item.label }))}
              value={value}
              onChange={onChange}
              error={error?.message}
            />
          )}
        />

        <View style={[styles.logoCard, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
          <PJText variant="label">Business logo (optional)</PJText>
          <View style={styles.logoRow}>
            <View style={styles.logoPreview}>
              {logoAsset ? (
                <Image source={{ uri: logoAsset.uri }} style={styles.logoImage} contentFit="cover" transition={150} />
              ) : (
                <View style={[styles.logoPlaceholder, { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border }]}>
                  <PJText variant="caption" tone="secondary" align="center">
                    No logo
                  </PJText>
                </View>
              )}
            </View>
            <View style={styles.logoActions}>
              <PJButton
                label={logoAsset ? 'Replace logo' : 'Upload logo'}
                variant="outline"
                onPress={() => void pickLogo()}
              />
              {logoAsset ? <PJButton label="Remove" variant="ghost" onPress={removeLogo} /> : null}
            </View>
          </View>
          {logoError ? <PJNotice tone="warning" message={logoError} /> : null}
          <PJText variant="caption" tone="secondary">
            Square images look best. JPG, PNG or WebP up to 5 MB.
          </PJText>
        </View>

        <Controller
          control={control}
          name="termsAccepted"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: value }}
              onPress={() => onChange(!value)}
              style={styles.termsRow}>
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
              <PJText variant="body" tone="secondary" style={styles.termsText}>
                I accept the Terms of Service and Privacy Policy.
              </PJText>
              {error ? <PJText variant="caption" tone="error">{error.message}</PJText> : null}
            </Pressable>
          )}
        />

        {flowError ? <PJNotice tone="error" message={flowError} /> : null}
        {register.isError && !flowError ? <PJNotice tone="error" message={register.error.message} /> : null}

        <PJButton label="Create partner account" fullWidth loading={busy || register.isPending} onPress={() => onSubmit()} />
      </View>

      <PJText variant="caption" tone="secondary" align="center" style={styles.bottomNote}>
        Already registered?{' '}
        <PJText variant="caption" weight="semibold" tone="primary" onPress={() => router.replace('/partner/login')}>
          Partner sign in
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
  form: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  logoCard: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  logoPreview: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  logoPlaceholder: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoActions: {
    flex: 1,
    gap: spacing.xs,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  termsText: {
    flex: 1,
  },
  bottomNote: {
    marginTop: spacing.md,
  },
});
