import { router, useLocalSearchParams } from 'expo-router';
import {
  Bookmark,
  Briefcase,
  GraduationCap,
  HeartHandshake,
  Languages,
  LockKeyhole,
  MapPin,
  Ruler,
  TriangleAlert,
  UserRound,
  UsersRound,
  WalletCards,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components/layout/Screen';
import { PJCard } from '@/components/ui/PJCard';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJInterestButton } from '@/components/ui/PJInterestButton';
import { PJSkeleton } from '@/components/ui/PJSkeleton';
import { DetailRowsSkeleton } from '@/components/ui/skeletons';
import { PJProfileImage } from '@/components/ui/PJProfileImage';
import { PJSectionHeader } from '@/components/ui/PJSectionHeader';
import { PJText } from '@/components/ui/PJText';
import { PJVerifiedBadge } from '@/components/ui/PJVerifiedBadge';
import { useAcceptInterest, useProfile, useSendInterest, useToggleShortlist } from '@/services/queries';
import { layout, radius, spacing, useTheme } from '@/theme';

export function ProfileDetailsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profileId = id ?? '';
  const profileQuery = useProfile(profileId);
  const sendInterest = useSendInterest();
  const acceptInterest = useAcceptInterest();
  const toggleShortlist = useToggleShortlist();

  const handleRetry = () => {
    void profileQuery.refetch();
  };

  if (!profileId) {
    return (
      <Screen edges={['left', 'right', 'bottom']}>
        <PJEmptyState
          icon={UserRound}
          title="Profile unavailable"
          description="No profile was selected. Return to your matches and choose a profile."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  if (profileQuery.isPending) {
    return (
      <Screen edges={['left', 'right', 'bottom']}>
        <View style={styles.content}>
          <PJSkeleton height={420} borderRadius={radius.card} />
          <PJSkeleton width="55%" height={26} />
          <PJSkeleton width="35%" height={14} />
          <DetailRowsSkeleton rows={5} />
        </View>
      </Screen>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <Screen edges={['left', 'right', 'bottom']}>
        <PJEmptyState
          icon={TriangleAlert}
          tone="error"
          title="We couldn’t load this profile"
          description="This profile may be unavailable. Please try again."
          actionLabel="Try again"
          onAction={handleRetry}
        />
      </Screen>
    );
  }

  const profile = profileQuery.data;
  const hasActionError = sendInterest.isError || acceptInterest.isError || toggleShortlist.isError;
  const interestLoading = sendInterest.isPending || acceptInterest.isPending;
  const details: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: Ruler, label: 'Height', value: profile.height },
    { icon: MapPin, label: 'Location', value: profile.location },
    { icon: GraduationCap, label: 'Education', value: profile.education },
    { icon: Briefcase, label: 'Occupation', value: profile.occupation },
    { icon: Languages, label: 'Mother tongue', value: profile.motherTongue },
    { icon: HeartHandshake, label: 'Religion', value: profile.religion },
    { icon: UsersRound, label: 'Community', value: profile.community },
    { icon: UserRound, label: 'Marital status', value: profile.maritalStatus },
    { icon: WalletCards, label: 'Annual income', value: profile.annualIncome },
  ];

  const handleInterest = () => {
    if (profile.interestStatus === 'sent' || profile.interestStatus === 'connected' || interestLoading) {
      return;
    }

    if (profile.interestStatus === 'received') {
      acceptInterest.mutate(profile.id);
    } else {
      sendInterest.mutate(profile.id);
    }
  };

  const handleShortlist = () => {
    if (!toggleShortlist.isPending) {
      toggleShortlist.mutate(profile.id);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background, paddingLeft: insets.left, paddingRight: insets.right }]}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
          <PJProfileImage
            uri={profile.photoUrl}
            locked={profile.photosPrivate}
            height={420}
            borderRadius={radius.card}
            accessibilityLabel={`${profile.name}'s profile photograph`}
          />

          {profile.photosPrivate ? (
            <PJCard style={[styles.privateNotice, { backgroundColor: theme.colors.surfaceElevated }]}>
              <LockKeyhole size={layout.iconMd} color={theme.colors.primary} />
              <PJText variant="body" tone="secondary" style={styles.flex}>
                These photos are private. An approved photo access request is required to view them.
              </PJText>
            </PJCard>
          ) : null}

          <View style={styles.identity}>
            <View style={styles.nameRow}>
              <PJText variant="h2" style={styles.flex}>
                {profile.name}, {profile.age}
              </PJText>
              <PJVerifiedBadge verified={profile.verified} showLabel />
            </View>
            <PJText variant="bodyLarge" tone="secondary">
              {profile.occupation}
            </PJText>
          </View>

          <PJCard style={styles.detailsCard}>
            {details.map(({ icon, label, value }) => (
              <ProfileMetaRow key={label} icon={icon} label={label} value={value} />
            ))}
          </PJCard>

          <View style={styles.aboutSection}>
            <PJSectionHeader title="About" />
            <PJCard>
              <PJText variant="bodyLarge">{profile.introduction}</PJText>
            </PJCard>
          </View>
        </ScrollView>

        <View
          style={[
            styles.actionBar,
            {
              backgroundColor: theme.colors.surface,
              borderTopColor: theme.colors.border,
              paddingBottom: Math.max(insets.bottom, spacing.sm),
            },
            theme.shadows.elevated,
          ]}>
          {hasActionError ? (
            <PJText variant="caption" tone="error" align="center">
              We couldn’t update this profile. Please try again.
            </PJText>
          ) : null}
          <View style={styles.actions}>
            <View style={styles.flex}>
              <PJInterestButton status={profile.interestStatus} onPress={handleInterest} loading={interestLoading} />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={profile.shortlisted ? `Remove ${profile.name} from shortlist` : `Shortlist ${profile.name}`}
              accessibilityState={{
                selected: profile.shortlisted,
                busy: toggleShortlist.isPending,
                disabled: toggleShortlist.isPending,
              }}
              disabled={toggleShortlist.isPending}
              onPress={handleShortlist}
              style={({ pressed }) => [
                styles.shortlistButton,
                {
                  backgroundColor: pressed ? theme.colors.surfaceElevated : theme.colors.surface,
                  borderColor: profile.shortlisted ? theme.colors.accent : theme.colors.border,
                  opacity: toggleShortlist.isPending ? 0.5 : 1,
                },
              ]}>
              <Bookmark
                size={layout.iconMd}
                color={profile.shortlisted ? theme.colors.accent : theme.colors.secondary}
                fill={profile.shortlisted ? theme.colors.accent : theme.colors.surface}
              />
            </Pressable>
          </View>
        </View>
      </View>
  );
}

function ProfileMetaRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  const theme = useTheme();

  return (
    <View style={styles.metaRow}>
      <Icon size={layout.iconMd} color={theme.colors.secondary} strokeWidth={1.75} />
      <PJText variant="body" tone="secondary" style={styles.metaLabel}>
        {label}
      </PJText>
      <PJText variant="body" style={styles.metaValue}>
        {value}
      </PJText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    paddingTop: layout.screenPadding,
    paddingBottom: spacing.xxl,
  },
  privateNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  identity: {
    gap: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  detailsCard: {
    gap: spacing.md,
  },
  metaRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaLabel: {
    width: 104,
  },
  metaValue: {
    flex: 1,
    textAlign: 'right',
  },
  aboutSection: {
    gap: spacing.sm,
  },
  actionBar: {
    gap: spacing.xs,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    flexShrink: 0,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  shortlistButton: {
    width: layout.primaryButtonHeight,
    height: layout.primaryButtonHeight,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
});
