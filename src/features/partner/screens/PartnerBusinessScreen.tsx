import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
import { useEffect } from 'react';

import { Screen } from '@/components/layout/Screen';
import { FormTextInput } from '@/components/forms/FormTextInput';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJChoiceField } from '@/components/ui/PJChoiceField';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { BusinessLogo, CoBrand, VerificationBadge } from '@/features/partner/components/BusinessIdentity';
import { usePartnerBusiness, useUpdatePartnerBusiness, useUploadPartnerLogo, useRemovePartnerLogo } from '@/features/partner/api';
import { BUSINESS_TYPES } from '@/services/api/partner';
import { partnerBusinessSchema, type PartnerBusinessFormValues } from '@/features/partner/schemas';
import { normalizeUrl, phoneDigits } from '@/features/partner/schemas';
import { pickImages, imageAssetProblem } from '@/features/partner/utils/pickImage';
import { usePartnerStore } from '@/store/partnerStore';
import { spacing, useTheme } from '@/theme';
import { Linking } from 'react-native';

export function PartnerBusinessScreen() {
  const theme = useTheme();
  const business = usePartnerBusiness();
  const update = useUpdatePartnerBusiness();
  const uploadLogo = useUploadPartnerLogo();
  const removeLogo = useRemovePartnerLogo();
  const setPartner = usePartnerStore((state) => state.setPartner);

  const [logoAsset, setLogoAsset] = useState<{ uri: string } | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error' | 'info'; message: string } | null>(null);

  const { control, handleSubmit, reset } = useForm<PartnerBusinessFormValues>({
    resolver: zodResolver(partnerBusinessSchema),
    defaultValues: {
      businessName: '',
      ownerName: '',
      businessType: 'marriage_bureau',
      businessLocation: '',
      businessAddress: '',
      businessDescription: '',
      contactEmail: '',
      contactPhone: '',
      whatsappNumber: '',
      website: '',
    },
  });

  useEffect(() => {
    if (business.data) {
      reset({
        businessName: business.data.business_name,
        ownerName: business.data.owner_name,
        businessType: business.data.business_type as any,
        businessLocation: business.data.business_location,
        businessAddress: business.data.business_address,
        businessDescription: business.data.business_description,
        contactEmail: business.data.contact_email,
        contactPhone: business.data.contact_phone,
        whatsappNumber: business.data.whatsapp_number,
        website: business.data.website,
      });
    }
  }, [business.data, reset]);

  const pickLogo = async () => {
    setLogoError(null);
    const { assets, error } = await pickImages({ multiple: false });
    if (error) {
      setLogoError(error);
      return;
    }
    const asset = assets[0];
    if (!asset) return;
    const problem = imageAssetProblem(asset);
    if (problem) {
      setLogoError(problem);
      return;
    }
    setLogoAsset({ uri: asset.uri });
  };

  const onSubmit = handleSubmit(async (values) => {
    setNotice(null);
    try {
      const updated = await update.mutateAsync({
        business_name: values.businessName,
        owner_name: values.ownerName,
        business_type: values.businessType,
        business_location: values.businessLocation,
        business_address: values.businessAddress,
        business_description: values.businessDescription,
        contact_email: values.contactEmail,
        contact_phone: values.contactPhone ? phoneDigits(values.contactPhone) : '',
        whatsapp_number: values.whatsappNumber ? phoneDigits(values.whatsappNumber) : '',
        website: values.website ? normalizeUrl(values.website) : '',
      });
      setPartner(updated);
      if (logoAsset) {
        try {
          const withLogo = await uploadLogo.mutateAsync({ uri: logoAsset.uri, fileName: null, mimeType: null });
          setPartner(withLogo);
          setLogoAsset(null);
        } catch (err) {
          setNotice({ tone: 'error', message: err instanceof Error ? err.message : 'Logo upload failed.' });
        }
      }
      setNotice({ tone: 'success', message: 'Business profile saved.' });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Could not save business profile.' });
    }
  });

  const onRemoveLogo = async () => {
    try {
      const updated = await removeLogo.mutateAsync();
      setPartner(updated);
      setLogoAsset(null);
      setNotice({ tone: 'success', message: 'Logo removed.' });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Could not remove logo.' });
    }
  };

  const currentLogo = logoAsset?.uri || business.data?.logo_url;

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <PJText variant="h1">Business Profile</PJText>
        <PJText variant="body" tone="secondary">
          Your business details, branding and contact information shown to members.
        </PJText>
      </View>

      {business.isPending ? (
        <PJLoadingIndicator message="Loading business…" />
      ) : business.isError ? (
        <PJNotice tone="error" message={business.error.message} />
      ) : (
        <>
          <PJCard padded elevated style={styles.logoCard}>
            <View style={styles.logoRow}>
              <BusinessLogo uri={currentLogo} name={business.data?.business_name ?? 'Business'} size={72} shape="rounded" />
              <View style={styles.logoBody}>
                <PJText variant="h3" numberOfLines={1}>
                  {business.data?.business_name}
                </PJText>
                <View style={styles.verifyRow}>
                  <VerificationBadge verified={business.data?.verified ?? false} showLabel />
                </View>
                <CoBrand name={business.data?.business_name ?? ''} logoUrl={currentLogo} size={16} />
              </View>
            </View>
            <View style={styles.logoActions}>
              <PJButton label={logoAsset ? 'Replace logo' : 'Upload logo'} variant="outline" onPress={() => void pickLogo()} />
              {logoAsset || business.data?.logo_url ? (
                <PJButton label="Remove logo" variant="ghost" onPress={() => (logoAsset ? setLogoAsset(null) : void onRemoveLogo())} />
              ) : null}
            </View>
            {logoError ? <PJNotice tone="warning" message={logoError} /> : null}
            {logoAsset ? <PJNotice tone="info" message="Logo will be uploaded when you save." /> : null}
          </PJCard>

          {business.data?.verification_status !== 'verified' ? (
            <PJNotice
              tone="info"
              message="Your business is not yet verified. Verification improves trust and visibility in business stories."
            />
          ) : null}

          <PJCard padded elevated style={styles.formCard}>
            <View style={styles.form}>
              <FormTextInput control={control} name="businessName" label="Business name" maxLength={160} />
              <FormTextInput control={control} name="ownerName" label="Owner name" maxLength={120} />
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
              <FormTextInput control={control} name="businessLocation" label="Business location" maxLength={160} />
              <FormTextInput control={control} name="businessAddress" label="Business address" maxLength={300} />
              <FormTextInput
                control={control}
                name="businessDescription"
                label="Business description"
                multiline
                numberOfLines={4}
                maxLength={2000}
                style={{ minHeight: 96, textAlignVertical: 'top' }}
              />
              <FormTextInput control={control} name="contactEmail" label="Contact email" keyboardType="email-address" maxLength={254} />
              <FormTextInput control={control} name="contactPhone" label="Contact phone" keyboardType="number-pad" maxLength={20} />
              <FormTextInput control={control} name="whatsappNumber" label="WhatsApp number" keyboardType="number-pad" maxLength={20} />
              <FormTextInput control={control} name="website" label="Website" autoCapitalize="none" maxLength={300} />
            </View>

            {notice ? <PJNotice tone={notice.tone} message={notice.message} onDismiss={() => setNotice(null)} /> : null}
            {update.isError ? <PJNotice tone="error" message={update.error.message} /> : null}

            <PJButton label="Save business profile" fullWidth loading={update.isPending || uploadLogo.isPending} onPress={() => onSubmit()} />
          </PJCard>

          <PJCard padded>
            <PJText variant="h3">Public page</PJText>
            <PJText variant="body" tone="secondary">
              Your public business page is available at pellijodi.in/businesses/{business.data?.id}. It shows only your active, public profiles.
            </PJText>
            <PJButton
              label="Open public page"
              variant="outline"
              fullWidth
              onPress={() => {
                const url = `https://pellijodi.in/businesses/${business.data?.id}`;
                Linking.openURL(url).catch(() => undefined);
              }}
            />
          </PJCard>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  logoCard: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  logoBody: {
    flex: 1,
    gap: spacing.xs,
  },
  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  logoActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  formCard: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  form: {
    gap: spacing.md,
  },
});
