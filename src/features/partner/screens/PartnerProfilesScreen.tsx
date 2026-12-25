import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Building2, Users } from 'lucide-react-native';
import { useEffect } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Screen } from '@/components/layout/Screen';
import { PJBottomSheet } from '@/components/ui/PJBottomSheet';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJChoiceField } from '@/components/ui/PJChoiceField';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { BusinessLogo, StatusPill } from '@/features/partner/components/BusinessIdentity';
import { PartnerPhotoManager } from '@/features/partner/components/PartnerPhotoManager';
import { PartnerProfilePreview } from '@/features/partner/components/PartnerProfilePreview';
import { getPartnerProfile } from '@/services/api/partner';
import { listPartnerProfiles, deletePartnerProfile, publishPartnerProfile, unpublishPartnerProfile, lockPartnerProfile, unlockPartnerProfile, updatePartnerProfile } from '@/services/api/partner';
import { invalidatePartnerQueries } from '@/features/partner/api';
import { formatNumber, timeAgo } from '@/features/partner/utils/format';
import { layout, radius, spacing, useTheme } from '@/theme';
import { router } from 'expo-router';

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'unpublished', label: 'Unpublished' },
  { value: 'suspended', label: 'Suspended' },
];

export function PartnerProfilesScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [previewProfile, setPreviewProfile] = useState<any>(null);
  const [photoProfile, setPhotoProfile] = useState<{ id: string; photos: any[] } | null>(null);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error' | 'info'; message: string } | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(handle);
  }, [query]);

  const profilesQuery = useInfiniteQuery({
    queryKey: ['partner', 'profiles', status, debouncedQuery],
    queryFn: ({ pageParam }) =>
      listPartnerProfiles({ status: status || undefined, query: debouncedQuery || undefined, page: pageParam, page_size: 12 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.meta.page < lastPage.meta.total_pages ? lastPage.meta.page + 1 : undefined,
  });

  const profiles = profilesQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const total = profilesQuery.data?.pages[0]?.meta.total ?? 0;

  const invalidate = async () => {
    await invalidatePartnerQueries(queryClient);
  };

  const runAction = async (label: string, fn: () => Promise<unknown>) => {
    setNotice(null);
    try {
      await fn();
      await invalidate();
      setNotice({ tone: 'success', message: `${label} completed.` });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : `${label} failed.` });
    }
  };

  const confirmDelete = (id: string, name: string) => {
    Alert.alert('Delete profile?', `“${name}” will be removed permanently.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => void runAction('Delete', () => deletePartnerProfile(id)),
      },
    ]);
  };

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <PJText variant="h1">My Profiles</PJText>
        <PJText variant="body" tone="secondary">
          {total} profile{total === 1 ? '' : 's'} in your catalogue.
        </PJText>
      </View>

      {notice ? <PJNotice tone={notice.tone} message={notice.message} onDismiss={() => setNotice(null)} /> : null}

      <View style={styles.searchRow}>
        <View style={[styles.searchInputWrap, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name"
            placeholderTextColor={theme.colors.textSecondary}
            style={[styles.searchInput, { color: theme.colors.textPrimary }]}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        <PJButton label="Add" variant="primary" onPress={() => router.push('/partner/profiles/new')} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {STATUS_OPTIONS.map((option) => (
          <PJChoiceField
            key={option.value}
            label=""
            options={[option]}
            value={status === option.value ? [option.value] : []}
            onChange={() => setStatus(option.value)}
          />
        ))}
      </ScrollView>

      {profilesQuery.isPending ? (
        <PJLoadingIndicator message="Loading profiles…" />
      ) : profilesQuery.isError ? (
        <PJEmptyState
          icon={Building2}
          tone="error"
          title="We couldn’t load profiles"
          description={profilesQuery.error.message}
          actionLabel="Try again"
          onAction={() => void profilesQuery.refetch()}
        />
      ) : profiles.length === 0 ? (
        <PJEmptyState
          icon={Users}
          title="No profiles yet"
          description="Add your first profile to start publishing."
          actionLabel="Add profile"
          onAction={() => router.push('/partner/profiles/new')}
        />
      ) : (
        <View style={styles.list}>
          {profiles.map((profile) => (
            <PJCard key={profile.id} padded={false} style={styles.card} elevated>
              <View style={styles.cardRow}>
                <BusinessLogo uri={profile.primary_photo?.url ?? null} name={profile.full_name} size={72} shape="rounded" />
                <View style={styles.cardBody}>
                  <View style={styles.nameRow}>
                    <PJText variant="bodyLarge" weight="semibold" numberOfLines={1} style={styles.flex}>
                      {profile.full_name}
                      {profile.age ? `, ${profile.age}` : ''}
                    </PJText>
                    <StatusPill status={profile.status} isLocked={profile.is_locked} />
                  </View>
                  <PJText variant="caption" tone="secondary" numberOfLines={1}>
                    {profile.highest_education || 'Education not added'} · {profile.occupation || 'Occupation not added'}
                  </PJText>
                  <PJText variant="caption" tone="secondary" numberOfLines={1}>
                    {profile.city}, {profile.state} · {profile.profile_views} views
                  </PJText>
                  <PJText variant="caption" tone="secondary">
                    Created {timeAgo(profile.created_at)}
                  </PJText>
                </View>
              </View>
              <View style={styles.actions}>
                <PJButton label="View" variant="ghost" onPress={async () => { try { const detail = await getPartnerProfile(profile.id); setPreviewProfile(detail); } catch (error) { setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Could not load profile.' }); } }} />
                <PJButton label="Edit" variant="ghost" onPress={() => router.push({ pathname: '/partner/profiles/[id]', params: { id: profile.id } })} />
                <PJButton
                  label={profile.status === 'active' ? 'Unpublish' : 'Publish'}
                  variant="ghost"
                  onPress={() =>
                    void runAction(profile.status === 'active' ? 'Unpublish' : 'Publish', () =>
                      profile.status === 'active'
                        ? unpublishPartnerProfile(profile.id)
                        : publishPartnerProfile(profile.id)
                    )
                  }
                />
                <PJButton
                  label={profile.is_locked ? 'Unlock' : 'Lock'}
                  variant="ghost"
                  onPress={() =>
                    void runAction(profile.is_locked ? 'Unlock' : 'Lock', () =>
                      profile.is_locked ? unlockPartnerProfile(profile.id) : lockPartnerProfile(profile.id)
                    )
                  }
                />
                <PJButton
                  label="Photos"
                  variant="ghost"
                  onPress={async () => {
                    try {
                      const detail = await getPartnerProfile(profile.id);
                      setPhotoProfile({ id: profile.id, photos: detail.photos });
                    } catch (error) {
                      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Could not load photos.' });
                    }
                  }}
                />
                <PJButton
                  label="Delete"
                  variant="ghost"
                  onPress={() => confirmDelete(profile.id, profile.full_name)}
                />
              </View>
            </PJCard>
          ))}

          {profilesQuery.hasNextPage ? (
            <PJButton
              label={profilesQuery.isFetchingNextPage ? 'Loading…' : 'Load more'}
              variant="outline"
              fullWidth
              loading={profilesQuery.isFetchingNextPage}
              onPress={() => void profilesQuery.fetchNextPage()}
            />
          ) : null}
        </View>
      )}

      <PJBottomSheet visible={previewProfile !== null} onClose={() => setPreviewProfile(null)} title={previewProfile?.full_name || 'Profile preview'} maxHeight="92%">
        {previewProfile ? <PartnerProfilePreview profile={previewProfile} /> : null}
      </PJBottomSheet>

      <PJBottomSheet
        visible={photoProfile !== null}
        onClose={() => setPhotoProfile(null)}
        title="Manage photos">
        {photoProfile ? (
          <PartnerPhotoManager
            profileId={photoProfile.id}
            photos={photoProfile.photos}
            onChanged={async () => {
              await invalidate();
            }}
          />
        ) : null}
      </PJBottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  searchInputWrap: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 46,
    justifyContent: 'center',
  },
  searchInput: {
    fontSize: 15,
    paddingVertical: 8,
  },
  filterRow: {
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  list: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  card: {
    overflow: 'hidden',
  },
  cardRow: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  flex: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
});
