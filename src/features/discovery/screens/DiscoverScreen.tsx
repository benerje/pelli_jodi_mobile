import { router } from 'expo-router';
import { TriangleAlert, UsersRound } from 'lucide-react-native';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJProfileCard } from '@/components/ui/PJProfileCard';
import { PJText } from '@/components/ui/PJText';
import { useAcceptInterest, useRecommendations, useSendInterest, useToggleShortlist } from '@/services/queries';
import { layout, spacing, useTheme } from '@/theme';
import type { MatchProfile } from '@/types/profile';

export function DiscoverScreen() {
  const theme = useTheme();
  const recommendations = useRecommendations();
  const sendInterest = useSendInterest();
  const acceptInterest = useAcceptInterest();
  const toggleShortlist = useToggleShortlist();
  const profiles = recommendations.data ?? [];
  const hasActionError = sendInterest.isError || acceptInterest.isError || toggleShortlist.isError;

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

  const emptyState = recommendations.isPending ? (
    <PJLoadingIndicator message="Loading sample profiles" fill={false} />
  ) : recommendations.isError ? (
    <PJEmptyState
      icon={TriangleAlert}
      tone="error"
      title="We couldn’t load profiles"
      description="Check your connection and try again."
      actionLabel="Try again"
      onAction={handleRefresh}
    />
  ) : (
    <PJEmptyState
      icon={UsersRound}
      title="No profiles to discover"
      description="New sample recommendations will appear here when they are available."
      actionLabel="Refresh"
      onAction={handleRefresh}
    />
  );

  return (
    <Screen flush edges={['left', 'right', 'bottom']}>
      <FlatList
        data={profiles}
        keyExtractor={(profile) => profile.id}
        renderItem={({ item: profile }) => (
          <PJProfileCard
            profile={profile}
            onPress={() => router.push({ pathname: '/profile/[id]', params: { id: profile.id } })}
            onInterestPress={() => handleInterest(profile)}
            onShortlistPress={() => handleShortlist(profile)}
          />
        )}
        ItemSeparatorComponent={ListSeparator}
        ListHeaderComponent={
          <View style={styles.header}>
            <PJText variant="body" tone="secondary">
              Explore thoughtful sample recommendations, one profile at a time.
            </PJText>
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
    gap: spacing.xs,
    paddingBottom: spacing.md,
  },
  separator: {
    height: spacing.md,
  },
});
