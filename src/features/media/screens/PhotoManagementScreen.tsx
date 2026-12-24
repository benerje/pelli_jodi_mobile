import * as ImagePicker from 'expo-image-picker';
import { CircleAlert, Images, LockKeyhole, MoreHorizontal, Plus, Save, Star, Unlock } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJBottomSheet } from '@/components/ui/PJBottomSheet';
import { PJButton } from '@/components/ui/PJButton';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PhotoGridSkeleton } from '@/components/ui/skeletons';
import { PJProfileImage } from '@/components/ui/PJProfileImage';
import { PJText } from '@/components/ui/PJText';
import { useMyPhotos, useSaveMyPhotos } from '@/services/queries';
import { layout, radius, spacing, useTheme } from '@/theme';
import type { ProfilePhoto } from '@/types/account';

type Notice = {
  message: string;
  tone: 'secondary' | 'success' | 'error';
};

type PhotoTileProps = {
  photo: ProfilePhoto;
  index: number;
  width: number;
  onActions: () => void;
};

function PhotoTile({ photo, index, width, onActions }: PhotoTileProps) {
  const theme = useTheme();

  return (
    <View style={[styles.photoTile, { width }]}>
      <View>
        <PJProfileImage
          uri={photo.uri}
          height={width * 1.25}
          borderRadius={radius.md}
          accessibilityLabel={`Photo ${index + 1}${photo.isMain ? ', main photo' : ''}${photo.isPrivate ? ', private' : ''}`}
        />
        <View style={styles.badges} pointerEvents="none">
          {photo.isMain ? (
            <View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
              <Star size={layout.iconSm - 2} color={theme.colors.textOnPrimary} fill={theme.colors.textOnPrimary} />
              <PJText variant="caption" tone="inverse" weight="semibold">
                Main
              </PJText>
            </View>
          ) : null}
          {photo.isPrivate ? (
            <View
              accessibilityLabel="Private photo"
              style={[styles.privateBadge, { backgroundColor: theme.colors.surface }]}
            >
              <LockKeyhole size={layout.iconSm} color={theme.colors.primary} />
            </View>
          ) : null}
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Actions for photo ${index + 1}`}
        onPress={onActions}
        style={({ pressed }) => [
          styles.photoActionsButton,
          { borderColor: theme.colors.border, backgroundColor: pressed ? theme.colors.surfaceElevated : theme.colors.surface },
        ]}>
        <MoreHorizontal size={layout.iconMd} color={theme.colors.primary} />
        <PJText variant="caption" weight="semibold">
          Photo actions
        </PJText>
      </Pressable>
    </View>
  );
}

export function PhotoManagementScreen() {
  const theme = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const { data, error, isError, isLoading, refetch } = useMyPhotos();
  const savePhotos = useSaveMyPhotos();
  const [draft, setDraft] = useState<ProfilePhoto[] | null>(null);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const photos = draft ?? data ?? [];
  const selectedPhoto = selectedPhotoId ? photos.find((photo) => photo.id === selectedPhotoId) : undefined;
  const gridGap = spacing.xs;
  const tileWidth = Math.max(
    layout.minTouchTarget,
    (windowWidth - layout.screenPadding * 2 - gridGap * 2) / 3
  );

  if (isLoading) {
    return (
      <Screen>
        <PhotoGridSkeleton />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen>
        <PJEmptyState
          icon={CircleAlert}
          tone="error"
          title="We couldn't load your photographs"
          description={error?.message ?? 'Please try again.'}
          actionLabel="Retry"
          onAction={() => void refetch()}
        />
      </Screen>
    );
  }

  const updateDraft = (nextPhotos: ProfilePhoto[]) => {
    setDraft(nextPhotos);
    setNotice(null);
  };

  const setAsMain = (id: string) => {
    updateDraft(photos.map((photo) => ({ ...photo, isMain: photo.id === id })));
    setSelectedPhotoId(null);
  };

  const togglePrivacy = (id: string) => {
    updateDraft(photos.map((photo) => (photo.id === id ? { ...photo, isPrivate: !photo.isPrivate } : photo)));
    setSelectedPhotoId(null);
  };

  const confirmDelete = (photoToDelete: ProfilePhoto) => {
    setSelectedPhotoId(null);
    Alert.alert('Delete this photo?', 'The photo will be removed when you save your changes.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          const remaining = photos.filter((photo) => photo.id !== photoToDelete.id);
          updateDraft(
            remaining.map((photo, index) => ({
              ...photo,
              isMain: photoToDelete.isMain ? index === 0 : photo.isMain,
            }))
          );
        },
      },
    ]);
  };

  const addPhotos = async () => {
    setNotice(null);
    setIsPicking(true);

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setNotice({
          message: 'Photo library permission was denied. You can allow access in your device settings and try again.',
          tone: 'error',
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (result.canceled || result.assets.length === 0) {
        return;
      }

      const needsMainPhoto = !photos.some((photo) => photo.isMain);
      const selectionId = Date.now();
      const additions: ProfilePhoto[] = result.assets.map((asset, index) => ({
        id: `local-${selectionId}-${index}`,
        uri: asset.uri,
        isMain: needsMainPhoto && index === 0,
        isPrivate: false,
      }));

      updateDraft([...photos, ...additions]);
      setNotice({
        message: `${additions.length} photo${additions.length === 1 ? '' : 's'} added. Save changes to upload them to your profile.`,
        tone: 'success',
      });
    } catch (pickerError) {
      setNotice({
        message: pickerError instanceof Error ? pickerError.message : 'The photo library could not be opened. Please try again.',
        tone: 'error',
      });
    } finally {
      setIsPicking(false);
    }
  };

  const saveChanges = () => {
    setNotice(null);
    savePhotos.mutate(photos, {
      onSuccess: () => {
        setDraft(null);
        setNotice({ message: 'Photo changes saved to your account.', tone: 'success' });
      },
    });
  };

  return (
    <View style={styles.container}>
      <Screen scroll contentStyle={styles.content}>
        <View style={styles.header}>
          <PJText variant="h2">My photographs</PJText>
          <PJText variant="body" tone="secondary">
            Choose a main photo and control which photos are private.
          </PJText>
        </View>

        <View style={styles.topActions}>
          <PJButton
            label="Add photos"
            icon={Plus}
            variant="outline"
            fullWidth
            loading={isPicking}
            disabled={savePhotos.isPending}
            onPress={() => void addPhotos()}
          />
          <PJButton
            label="Save changes"
            icon={Save}
            fullWidth
            disabled={draft === null || isPicking || savePhotos.isPending}
            onPress={saveChanges}
          />
        </View>

        {notice ? (
          <PJText variant="body" tone={notice.tone} accessibilityLiveRegion="polite">
            {notice.message}
          </PJText>
        ) : null}
        {savePhotos.error ? (
          <PJText variant="body" tone="error" accessibilityLiveRegion="polite">
            {savePhotos.error.message}
          </PJText>
        ) : null}

        {photos.length > 0 ? (
          <View style={[styles.grid, { gap: gridGap }]}>
            {photos.map((photo, index) => (
              <PhotoTile
                key={photo.id}
                photo={photo}
                index={index}
                width={tileWidth}
                onActions={() => setSelectedPhotoId(photo.id)}
              />
            ))}
          </View>
        ) : (
          <PJEmptyState
            icon={Images}
            title="No photographs yet"
            description="Add a few recent photos from your device to complete your profile."
            actionLabel="Add photos"
            onAction={() => void addPhotos()}
          />
        )}

        <PJText variant="caption" tone="secondary">
          Photos are uploaded to private storage and reviewed before they appear on your profile.
        </PJText>

        <PJBottomSheet visible={selectedPhoto !== undefined} onClose={() => setSelectedPhotoId(null)} title="Photo actions">
          {selectedPhoto ? (
            <>
              <PJText variant="body" tone="secondary">
                Choose what to do with this photograph, then save your changes.
              </PJText>
              <PJButton
                label={selectedPhoto.isMain ? 'This is the main photo' : 'Set as main photo'}
                icon={Star}
                variant={selectedPhoto.isMain ? 'secondary' : 'outline'}
                disabled={selectedPhoto.isMain}
                fullWidth
                onPress={() => setAsMain(selectedPhoto.id)}
              />
              <PJButton
                label={selectedPhoto.isPrivate ? 'Make photo public' : 'Make photo private'}
                icon={selectedPhoto.isPrivate ? Unlock : LockKeyhole}
                variant="outline"
                fullWidth
                onPress={() => togglePrivacy(selectedPhoto.id)}
              />
              <PJButton
                label="Delete photo"
                variant="ghost"
                fullWidth
                onPress={() => confirmDelete(selectedPhoto)}
              />
            </>
          ) : null}
        </PJBottomSheet>
      </Screen>

      {savePhotos.isPending ? (
        <View
          accessibilityLiveRegion="polite"
          accessibilityLabel="Uploading photos"
          style={[
            styles.uploadingBadge,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <PJText variant="caption" weight="semibold">
            Uploading…
          </PJText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  uploadingBadge: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  content: {
    gap: spacing.md,
  },
  header: {
    gap: spacing.xxs,
  },
  topActions: {
    gap: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  photoTile: {
    gap: spacing.xs,
  },
  badges: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    right: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xxs,
  },
  badge: {
    minHeight: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
  },
  privateBadge: {
    width: spacing.xl,
    height: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    marginLeft: 'auto',
  },
  photoActionsButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xxs,
    borderWidth: 1,
    borderRadius: radius.sm,
  },
});
