import { router } from 'expo-router';
import {
  Bell,
  Compass,
  Crown,
  Search,
  Settings,
  Store,
  TriangleAlert,
  UsersRound,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { BrandLogoImage } from '@/components/ui/BrandLogo';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { ProfileCardSkeleton } from '@/components/ui/skeletons';
import { BusinessStoriesRow } from '@/features/businesses/components/BusinessStoriesRow';
import { PJProfileCard } from '@/components/ui/PJProfileCard';
import { PJSectionHeader } from '@/components/ui/PJSectionHeader';
import { PJText } from '@/components/ui/PJText';
import { useAcceptInterest, useRecommendations, useSendInterest, useToggleShortlist } from '@/services/queries';
import { layout, radius, spacing, useTheme } from '@/theme';
import type { MatchProfile } from '@/types/profile';

export function HomeScreen() {
  const theme = useTheme();
  const recommendations = useRecommendations();
  const sendInterest = useSendInterest();
  const acceptInterest = useAcceptInterest();
  const toggleShortlist = useToggleShortlist();

  const profiles = recommendations.data ?? [];
  const todaysMatch = profiles[0];
  const recommendedProfiles = profiles.slice(1, 3);
  const hasActionError = sendInterest.isError || acceptInterest.isError || toggleShortlist.isError;

  const quickActions = [
    { label: 'Discover', icon: Compass, onPress: () => router.push('/discover') },
    { label: 'Search', icon: Search, onPress: () => router.push('/search') },
    { label: 'Membership', icon: Crown, onPress: () => router.push('/subscription') },
    { label: 'Businesses', icon: Store, onPress: () => router.push('/businesses') },
  ];

  const handleRetry = () => {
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

  const openProfile = (profile: MatchProfile) => {
    router.push({ pathname: '/profile/[id]', params: { id: profile.id } });
  };

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.brandBlock}>
          <View accessibilityRole="header" style={styles.brandLogo}>
            <BrandLogoImage width={112} />
          </View>
          <PJText variant="body" tone="secondary">
            Namaste — here are your latest matches.
          </PJText>
        </View>
        <View style={styles.headerActions}>
          <IconButton icon={Bell} label="Open notifications" onPress={() => router.push('/notifications')} />
          <IconButton icon={Settings} label="Open settings" onPress={() => router.push('/settings')} />
        </View>
      </View>

      <BusinessStoriesRow />

      <View style={styles.quickSection}>
        <PJSectionHeader title="Quick actions" />
        <View style={styles.quickActions}>
          {quickActions.map(({ label, icon: Icon, onPress }) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={onPress}
              style={({ pressed }) => [
                styles.quickAction,
                {
                  backgroundColor: pressed ? theme.colors.surfaceElevated : theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}>
              <View style={[styles.quickActionIcon, { backgroundColor: theme.colors.surfaceElevated }]}>
                <Icon size={layout.iconLg} color={theme.colors.primary} strokeWidth={1.75} />
              </View>
              <PJText variant="caption" weight="semibold" align="center">
                {label}
              </PJText>
            </Pressable>
          ))}
        </View>
      </View>

      {hasActionError ? (
        <PJText variant="caption" tone="error" style={styles.actionError}>
          We couldn’t update that profile. Please try the action again.
        </PJText>
      ) : null}

      {recommendations.isPending ? (
        <View style={styles.recommendations}>
          <ProfileCardSkeleton count={2} />
        </View>
      ) : recommendations.isError ? (
        <PJEmptyState
          icon={TriangleAlert}
          tone="error"
          title="We couldn’t load your matches"
          description="Check your connection and try loading your recommendations again."
          actionLabel="Try again"
          onAction={handleRetry}
        />
      ) : !todaysMatch ? (
        <PJEmptyState
          icon={UsersRound}
          title="No recommendations yet"
          description="Check back soon for new matches."
          actionLabel="Refresh"
          onAction={handleRetry}
        />
      ) : (
        <View style={styles.recommendations}>
          <View style={styles.section}>
            <PJSectionHeader title="Today’s match" subtitle="A recommendation picked for you." />
            <PJProfileCard
              profile={todaysMatch}
              onPress={() => openProfile(todaysMatch)}
              onInterestPress={() => handleInterest(todaysMatch)}
              onShortlistPress={() => handleShortlist(todaysMatch)}
            />
          </View>

          <View style={styles.section}>
            <PJSectionHeader title="Recommended for you" actionLabel="View all" onAction={() => router.push('/matches')} />
            {recommendedProfiles.length > 0 ? (
              <View style={styles.compactList}>
                {recommendedProfiles.map((profile) => (
                  <PJProfileCard
                    key={profile.id}
                    profile={profile}
                    compact
                    onPress={() => openProfile(profile)}
                    onInterestPress={() => handleInterest(profile)}
                    onShortlistPress={() => handleShortlist(profile)}
                  />
                ))}
              </View>
            ) : (
              <PJText variant="body" tone="secondary">
                More recommendations will appear here.
              </PJText>
            )}
          </View>
        </View>
      )}
    </Screen>
  );
}

function IconButton({ icon: Icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: pressed ? theme.colors.surfaceElevated : theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}>
      <Icon size={layout.iconMd} color={theme.colors.primary} strokeWidth={1.9} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  brandBlock: {
    flex: 1,
    gap: spacing.xxs,
  },
  brandLogo: {
    alignSelf: 'flex-start',
    marginBottom: spacing.xxs,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  iconButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickSection: {
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  quickAction: {
    flex: 1,
    minHeight: 104,
    padding: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  quickActionIcon: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionError: {
    marginTop: spacing.md,
  },
  recommendations: {
    gap: spacing.xl,
    marginTop: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  compactList: {
    gap: spacing.sm,
  },
});
