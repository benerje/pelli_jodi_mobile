import { Image } from 'expo-image';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useState } from 'react';

import { PJButton } from '@/components/ui/PJButton';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import {
  deletePartnerProfilePhoto,
  updatePartnerProfilePhoto,
  uploadPartnerProfilePhoto,
  type PartnerProfilePhoto,
} from '@/services/api/partner';
import { imageAssetProblem, pickImages } from '@/features/partner/utils/pickImage';
import { radius, spacing, useTheme } from '@/theme';

export function PartnerPhotoManager({
  profileId,
  photos,
  onChanged,
}: {
  profileId: string;
  photos: PartnerProfilePhoto[];
  onChanged: () => void | Promise<void>;
}) {
  const theme = useTheme();
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error' | 'info'; message: string } | null>(null);

  const addPhotos = async () => {
    setNotice(null);
    setPicking(true);
    try {
      const remaining = Math.max(0, 10 - photos.length);
      if (remaining === 0) {
        setNotice({ tone: 'info', message: 'You can add up to 10 photos.' });
        return;
      }
      const { assets, error } = await pickImages({ multiple: true, selectionLimit: remaining });
      if (error) {
        setNotice({ tone: 'error', message: error });
        return;
      }
      if (assets.length === 0) return;

      const accepted: typeof assets = [];
      for (const asset of assets) {
        const problem = imageAssetProblem(asset);
        if (problem) {
          setNotice({ tone: 'error', message: problem });
          continue;
        }
        accepted.push(asset);
      }
      if (accepted.length === 0) return;

      setBusy(true);
      let primaryId: string | null = null;
      const needsPrimary = !photos.some((photo) => photo.is_primary);
      const failures: string[] = [];
      for (const [index, asset] of accepted.entries()) {
        try {
          const uploaded = await uploadPartnerProfilePhoto(profileId, {
            uri: asset.uri,
            fileName: asset.fileName ?? null,
            mimeType: asset.mimeType ?? null,
          });
          if (needsPrimary && index === 0) primaryId = uploaded.id;
        } catch (err) {
          failures.push(err instanceof Error ? err.message : 'Upload failed');
        }
      }
      if (primaryId) {
        try {
          await updatePartnerProfilePhoto(profileId, primaryId, { is_primary: true });
        } catch (err) {
          failures.push(err instanceof Error ? err.message : 'Could not set the primary photo.');
        }
      }
      await onChanged();
      if (failures.length > 0) {
        setNotice({ tone: 'error', message: failures[0] ?? 'Upload failed' });
      } else {
        setNotice({ tone: 'success', message: `${accepted.length} photo${accepted.length === 1 ? '' : 's'} uploaded.` });
      }
    } finally {
      setPicking(false);
      setBusy(false);
    }
  };

  const togglePrivate = async (photo: PartnerProfilePhoto) => {
    setBusy(true);
    setNotice(null);
    try {
      await updatePartnerProfilePhoto(profileId, photo.id, { is_private: !photo.is_private });
      await onChanged();
    } catch (err) {
      setNotice({ tone: 'error', message: err instanceof Error ? err.message : 'Could not update the photo.' });
    } finally {
      setBusy(false);
    }
  };

  const makePrimary = async (photo: PartnerProfilePhoto) => {
    setBusy(true);
    setNotice(null);
    try {
      await updatePartnerProfilePhoto(profileId, photo.id, { is_primary: true });
      await onChanged();
    } catch (err) {
      setNotice({ tone: 'error', message: err instanceof Error ? err.message : 'Could not update the photo.' });
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = (photo: PartnerProfilePhoto) => {
    Alert.alert('Remove photo?', 'This photo will be deleted permanently.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          setNotice(null);
          try {
            await deletePartnerProfilePhoto(profileId, photo.id);
            await onChanged();
            setNotice({ tone: 'success', message: 'Photo removed.' });
          } catch (err) {
            setNotice({ tone: 'error', message: err instanceof Error ? err.message : 'Could not remove the photo.' });
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {notice ? <PJNotice tone={notice.tone} message={notice.message} onDismiss={() => setNotice(null)} /> : null}
      <View style={styles.header}>
        <PJText variant="body" tone="secondary">
          {photos.length}/{10} photos · JPG, PNG or WebP · up to 5 MB each
        </PJText>
        <PJButton
          label="Add photos"
          variant="outline"
          loading={picking || busy}
          disabled={busy || photos.length >= 10}
          onPress={() => void addPhotos()}
        />
      </View>

      {photos.length === 0 ? (
        <PJText variant="body" tone="secondary" align="center" style={styles.empty}>
          No photos yet. Profiles with a clear primary photo get more genuine enquiries.
        </PJText>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {photos.map((photo) => (
            <View key={photo.id} style={styles.photoCard}>
              <Image source={{ uri: photo.thumbnail_url || photo.url }} style={styles.photo} contentFit="cover" contentPosition="top" transition={150} />
              {photo.is_primary ? (
                <View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
                  <PJText variant="caption" weight="bold" tone="inverse">
                    Primary
                  </PJText>
                </View>
              ) : null}
              {photo.is_private ? (
                <View style={[styles.badge, styles.badgeRight, { backgroundColor: theme.colors.textSecondary }]}>
                  <PJText variant="caption" weight="bold" tone="inverse">
                    Private
                  </PJText>
                </View>
              ) : null}
              <View style={styles.photoActions}>
                {!photo.is_primary ? (
                  <PJButton label="Primary" variant="ghost" onPress={() => void makePrimary(photo)} disabled={busy} />
                ) : null}
                <PJButton
                  label={photo.is_private ? 'Make public' : 'Make private'}
                  variant="ghost"
                  onPress={() => void togglePrivate(photo)}
                  disabled={busy}
                />
                <PJButton label="Remove" variant="ghost" onPress={() => removePhoto(photo)} disabled={busy} />
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  header: {
    gap: spacing.xs,
  },
  empty: {
    paddingVertical: spacing.lg,
  },
  row: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  photoCard: {
    width: 150,
    gap: spacing.xs,
  },
  photo: {
    width: 150,
    height: 190,
    borderRadius: radius.md,
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  badgeRight: {
    left: undefined,
    right: 8,
  },
  photoActions: {
    gap: 2,
  },
});
