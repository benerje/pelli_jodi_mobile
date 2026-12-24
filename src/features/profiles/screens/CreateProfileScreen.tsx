import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Camera, X } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import { FormTextInput } from '@/components/forms/FormTextInput';
import { Screen } from '@/components/layout/Screen';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJButton } from '@/components/ui/PJButton';
import { PJFilterChip } from '@/components/ui/PJFilterChip';
import { PJText } from '@/components/ui/PJText';
import { useCreateMyProfile, useMyProfile, useSaveMyPhotos } from '@/services/queries';
import { layout, radius, spacing, useTheme } from '@/theme';
import type { ProfilePhoto } from '@/types/account';

import { profileSetupSchema, type ProfileSetupFormValues } from '../schemas';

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

/** Creates the matrimonial profile for a user who has authenticated but has no profile yet. */
export function CreateProfileScreen() {
  const theme = useTheme();
  const createProfile = useCreateMyProfile();
  const savePhotos = useSaveMyPhotos();
  const { data: existingProfile } = useMyProfile();
  const [flowError, setFlowError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<ProfilePhoto[]>([]);
  const [isPicking, setIsPicking] = useState(false);
  const { control, handleSubmit } = useForm<ProfileSetupFormValues>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: {
      fullName: existingProfile?.fullName ?? '',
      gender: existingProfile?.gender.toLowerCase() === 'female' ? 'female' : 'male',
      profileFor: 'self',
    },
  });

  const addPhotos = async () => {
    setFlowError(null);
    setIsPicking(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setFlowError('Photo library permission was denied. Allow access in settings and try again.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.8,
      });
      if (result.canceled || result.assets.length === 0) return;
      const needsMainPhoto = !photos.some((photo) => photo.isMain);
      const selectionId = Date.now();
      setPhotos([
        ...photos,
        ...result.assets.map((asset, index) => ({
          id: `local-${selectionId}-${index}`,
          uri: asset.uri,
          isMain: needsMainPhoto && index === 0,
          isPrivate: false,
        })),
      ]);
    } catch (pickerError) {
      setFlowError(
        pickerError instanceof Error ? pickerError.message : 'The photo library could not be opened. Please try again.'
      );
    } finally {
      setIsPicking(false);
    }
  };

  const removePhoto = (id: string) => {
    const remaining = photos.filter((photo) => photo.id !== id);
    const hadMain = photos.find((photo) => photo.id === id)?.isMain ?? false;
    setPhotos(
      hadMain && remaining.length > 0
        ? remaining.map((photo, index) => ({ ...photo, isMain: index === 0 }))
        : remaining
    );
  };

  const onSubmit = handleSubmit(async (values) => {
    setFlowError(null);
    try {
      await createProfile.mutateAsync(values);
    } catch (error) {
      setFlowError(error instanceof Error ? error.message : 'Could not create your profile.');
      return;
    }
    if (photos.length > 0) {
      try {
        await savePhotos.mutateAsync(photos);
      } catch {
        // The profile exists; photos can be retried from My photographs.
      }
    }
    router.replace('/(tabs)');
  });

  const busy = createProfile.isPending || savePhotos.isPending;

  return (
    <Screen scroll>
      <View style={styles.header}>
        <BrandLogoImage width={160} />
        <PJText variant="h2" align="center">
          Create your matrimonial profile
        </PJText>
        <PJText variant="body" tone="secondary" align="center">
          Add the basics now, then complete your details.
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

        <View style={styles.photoSection}>
          <PJText variant="label">Profile photos (optional)</PJText>
          <PJText variant="caption" tone="secondary">
            Add a clear photo of yourself. You can set a main photo and privacy later in My photographs.
          </PJText>
          {photos.length > 0 ? (
            <View style={styles.photoGrid}>
              {photos.map((photo) => (
                <View key={photo.id} style={styles.photoWrap}>
                  <Image source={{ uri: photo.uri }} style={styles.photoThumb} contentFit="cover" />
                  {photo.isMain ? (
                    <View style={[styles.mainBadge, { backgroundColor: theme.colors.primary }]}>
                      <PJText variant="caption" tone="inverse" weight="semibold">
                        Main
                      </PJText>
                    </View>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Remove photo"
                    onPress={() => removePhoto(photo.id)}
                    style={[styles.removeBadge, { backgroundColor: theme.colors.surface }]}>
                    <X size={layout.iconSm} color={theme.colors.primary} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}
          <PJButton
            label={photos.length > 0 ? 'Add more photos' : 'Add photos'}
            icon={Camera}
            variant="outline"
            fullWidth
            loading={isPicking}
            disabled={busy}
            onPress={() => void addPhotos()}
          />
        </View>

        {flowError ? <PJText variant="caption" tone="error">{flowError}</PJText> : null}

        <PJButton
          label={busy ? 'Creating your profile…' : 'Create profile'}
          fullWidth
          loading={busy}
          disabled={busy}
          onPress={() => void onSubmit()}
        />
      </View>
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
  photoSection: {
    gap: spacing.xs,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginVertical: spacing.xs,
  },
  photoWrap: {
    width: 84,
    height: 84,
  },
  photoThumb: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
  },
  mainBadge: {
    position: 'absolute',
    left: spacing.xxs,
    bottom: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: 1,
    borderRadius: radius.pill,
  },
  removeBadge: {
    position: 'absolute',
    top: -spacing.xxs,
    right: -spacing.xxs,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
