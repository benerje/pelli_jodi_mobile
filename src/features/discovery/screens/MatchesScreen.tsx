import { router } from 'expo-router';
import { TriangleAlert, UsersRound } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJFilterChip } from '@/components/ui/PJFilterChip';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJProfileCard } from '@/components/ui/PJProfileCard';
import { PJText } from '@/components/ui/PJText';
import { useAcceptInterest, useRecommendations, useSendInterest, useToggleShortlist } from '@/services/queries';
import { layout, spacing, useTheme } from '@/theme';
import type { MatchProfile } from '@/types/profile';

type MatchFilter = 'all' | 'verified' | 'received' | 'shortlisted';

const MATCH_FILTERS: readonly { value: MatchFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'verified', label: 'Verified' },
  { value: 'received', label: 'Received' },
  { value: 'shortlisted', label: 'Shortlisted' },
];

export function MatchesScreen() {
  const theme = useTheme();
  const recommendations = useRecommendations();
  const sendInterest = useSendInterest();
  const acceptInterest = useAcceptInterest();
  const toggleShortlist = useToggleShortlist();
  const [activeFilter, setActiveFilter] = useState<MatchFilter>('all');
  const hasActionError = sendInterest.isError || acceptInterest.isError || toggleShortlist.isError;

  const profiles = useMemo(() => {
    const allProfiles = recommendations.data ?? [];

    switch (activeFilter) {
      case 'verified':
        return allProfiles.filter((profile) => profile.verified);
      case 'received':
        return allProfiles.filter((profile) => profile.interestStatus === 'received');
      case 'shortlisted':
        return allProfiles.filter((profile) => profile.shortlisted);
      case 'all':
        return allProfiles;
    }
  }, [activeFilter, recommendations.data]);

  const handleRefresh = () => {
    void recommendations.refetch();
  };

  const handleInterest = (profile: MatchProfile) => {
    if (
      profile.interestStatus === 'sent' ||
      profile.interestStatus === 'connected' ||
      sendInterest.isPending ||
      acceptInterest.isPending
    ) {
      return;
    }

    if (profile.interestStatus === 'received') {
      acceptInterest.mutate(profile.id);
    } else {
      sendInterest.mutate(profile.id);
    }
  };

  const handleShortlist = (profile: MatchProfile) => {
    if (!toggleShortlist.isPending) {
      toggleShortlist.mutate(profile.id);
    }
  };

  let emptyState = (
    <PJEmptyState
      icon={UsersRound}
      title="No matches yet"
      description="Recommendations based on your partner preferences will appear here."
      actionLabel="Refresh"
      onAction={handleRefresh}
    />
  );

  if (recommendations.isPending) {
    emptyState = <PJLoadingIndicator message="Finding your matches" fill={false} />;
  } else if (recommendations.isError) {
    emptyState = (
      <PJEmptyState
        icon={TriangleAlert}
        tone="error"
        title="We couldn’t load your matches"
        description="Check your connection and try again."
        actionLabel="Try again"
        onAction={handleRefresh}
      />
    );
  } else if (activeFilter !== 'all') {
    emptyState = (
      <PJEmptyState
        icon={UsersRound}
        title="No profiles in this view"
        description="Try another shortcut or return to all of your recommendations."
        actionLabel="Show all"
        onAction={() => setActiveFilter('all')}
      />
    );
  }

  return (
    <Screen flush edges={['top', 'left', 'right']}>
      <FlatList
        data={profiles}
        keyExtractor={(profile) => profile.id}
        renderItem={({ item: profile }) => (
          <PJProfileCard
            profile={profile}
            compact={false}
            onPress={() => router.push({ pathname: '/profile/[id]', params: { id: profile.id } })}
            onInterestPress={() => handleInterest(profile)}
            onShortlistPress={() => handleShortlist(profile)}
          />
        )}
        ItemSeparatorComponent={ListSeparator}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleBlock}>
              <PJText variant="h1" accessibilityRole="header">
                Your matches
              </PJText>
              <PJText variant="body" tone="secondary">
                Sample recommendations shaped by your partner preferences.
              </PJText>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
              {MATCH_FILTERS.map((filter) => (
                <PJFilterChip
                  key={filter.value}
                  label={filter.label}
                  selected={activeFilter === filter.value}
                  onPress={() => setActiveFilter(filter.value)}
                />
              ))}
            </ScrollView>
            {hasActionError ? (
              <PJText variant="caption" tone="error">
                We couldn’t update that profile. Please try the action again.
              </PJText>
            ) : null}
          </View>
        }
        ListEmptyComponent={emptyState}
        contentContainerStyle={[styles.content, profiles.length === 0 ? styles.emptyContent : null]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={recommendations.isRefetching}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
            progressBackgroundColor={theme.colors.surface}
          />
        }
      />
    </Screen>
  );
}

function ListSeparator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: layout.screenPadding,
  },
  emptyContent: {
    flexGrow: 1,
  },
  header: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  titleBlock: {
    gap: spacing.xs,
  },
  filters: {
    gap: spacing.xs,
    paddingRight: spacing.md,
  },
  separator: {
    height: spacing.md,
  },
});
