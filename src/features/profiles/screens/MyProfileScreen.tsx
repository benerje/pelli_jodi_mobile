import { router } from 'expo-router';
import {
  BookOpen,
  BriefcaseBusiness,
  ChevronRight,
  CircleAlert,
  Crown,
  GraduationCap,
  HeartHandshake,
  Images,
  IndianRupee,
  Languages,
  MapPin,
  Pencil,
  Ruler,
  Settings,
  UserRound,
  UsersRound,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJAvatar } from '@/components/ui/PJAvatar';
import { PJCard } from '@/components/ui/PJCard';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { DetailRowsSkeleton, ProfileHeaderSkeleton } from '@/components/ui/skeletons';
import { PJSkeleton } from '@/components/ui/PJSkeleton';
import { PJSectionHeader } from '@/components/ui/PJSectionHeader';
import { PJText } from '@/components/ui/PJText';
import { useMyProfile } from '@/services/queries';
import { layout, radius, spacing, useTheme } from '@/theme';

type ProfileRoute = '/edit-profile' | '/photos' | '/subscription' | '/settings';

type ProfileLinkProps = {
  label: string;
  description: string;
  route: ProfileRoute;
  icon: LucideIcon;
  showDivider: boolean;
};

function ProfileLink({ label, description, route, icon: Icon, showDivider }: ProfileLinkProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => router.push(route)}
      style={({ pressed }) => [
        styles.linkRow,
        showDivider ? { borderBottomColor: theme.colors.border, borderBottomWidth: StyleSheet.hairlineWidth } : null,
        pressed ? { backgroundColor: theme.colors.surfaceElevated } : null,
      ]}>
      <View style={[styles.linkIcon, { backgroundColor: theme.colors.surfaceElevated }]}>
        <Icon size={layout.iconMd} color={theme.colors.primary} />
      </View>
      <View style={styles.flex}>
        <PJText variant="bodyLarge" weight="semibold">
          {label}
        </PJText>
        <PJText variant="caption" tone="secondary">
          {description}
        </PJText>
      </View>
      <ChevronRight size={layout.iconMd} color={theme.colors.textSecondary} />
    </Pressable>
  );
}

type DetailRowProps = {
  label: string;
  value: string;
  icon: LucideIcon;
  showDivider: boolean;
};

function DetailRow({ label, value, icon: Icon, showDivider }: DetailRowProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.detailRow,
        showDivider ? { borderBottomColor: theme.colors.border, borderBottomWidth: StyleSheet.hairlineWidth } : null,
      ]}>
      <Icon size={layout.iconMd} color={theme.colors.primary} />
      <View style={styles.flex}>
        <PJText variant="caption" tone="secondary">
          {label}
        </PJText>
        <PJText variant="bodyLarge">{value || 'Not provided'}</PJText>
      </View>
    </View>
  );
}

export function MyProfileScreen() {
  const theme = useTheme();
  const { data: myProfile, error, isError, isLoading, refetch } = useMyProfile();

  if (isLoading) {
    return (
      <Screen contentStyle={styles.skeletonContent}>
        <View style={styles.titleBlock}>
          <PJSkeleton width="40%" height={28} />
          <PJSkeleton width="70%" height={14} />
        </View>
        <ProfileHeaderSkeleton />
        <DetailRowsSkeleton rows={5} />
      </Screen>
    );
  }

  if (isError) {
    const missingProfile = /not been created|profile_not_found/i.test(error?.message ?? '');
    return (
      <Screen>
        <PJEmptyState
          icon={CircleAlert}
          tone="error"
          title="We couldn't load your profile"
          description={error?.message ?? 'Please try again.'}
          actionLabel={missingProfile ? 'Create your profile' : 'Retry'}
          onAction={() => (missingProfile ? router.push('/create-profile') : void refetch())}
        />
      </Screen>
    );
  }

  if (!myProfile) {
    return (
      <Screen>
        <PJEmptyState
          icon={UserRound}
          title="No profile details yet"
          description="Your profile details will appear here once they are available."
          actionLabel="Retry"
          onAction={() => void refetch()}
        />
      </Screen>
    );
  }

  const completeness = Math.min(100, Math.max(0, myProfile.profileCompleteness));
  const details: Omit<DetailRowProps, 'showDivider'>[] = [
    { label: 'Education', value: myProfile.education, icon: GraduationCap },
    { label: 'Occupation', value: myProfile.occupation, icon: BriefcaseBusiness },
    { label: 'Height', value: myProfile.height, icon: Ruler },
    { label: 'Mother tongue', value: myProfile.motherTongue, icon: Languages },
    { label: 'Religion', value: myProfile.religion, icon: BookOpen },
    { label: 'Community', value: myProfile.community, icon: UsersRound },
    { label: 'Marital status', value: myProfile.maritalStatus, icon: HeartHandshake },
    { label: 'Annual income', value: myProfile.annualIncome, icon: IndianRupee },
  ];
  const links: Omit<ProfileLinkProps, 'showDivider'>[] = [
    { label: 'Edit profile', description: 'Update your personal details', route: '/edit-profile', icon: Pencil },
    { label: 'My photographs', description: 'Choose main and private photos', route: '/photos', icon: Images },
    { label: 'Membership', description: 'View plans and your current plan', route: '/subscription', icon: Crown },
    { label: 'Settings', description: 'Appearance, privacy and account', route: '/settings', icon: Settings },
  ];

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.titleBlock}>
        <PJText variant="h1">My profile</PJText>
        <PJText variant="body" tone="secondary">
          Review and manage how your profile appears.
        </PJText>
      </View>

      <PJCard style={styles.headerCard}>
        <PJAvatar uri={myProfile.photoUrl} name={myProfile.fullName} size="xl" />
        <View style={styles.headerText}>
          <PJText variant="h2" align="center">
            {myProfile.fullName}
          </PJText>
          <View style={styles.locationRow}>
            <MapPin size={layout.iconSm} color={theme.colors.textSecondary} />
            <PJText variant="body" tone="secondary">
              {myProfile.location}
            </PJText>
          </View>
        </View>
        <View style={styles.progressBlock}>
          <View style={styles.progressLabels}>
            <PJText variant="label">Profile completeness</PJText>
            <PJText variant="label" tone="primary">
              {completeness}%
            </PJText>
          </View>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel="Profile completeness"
            accessibilityValue={{ min: 0, max: 100, now: completeness, text: `${completeness}%` }}
            style={[styles.progressTrack, { backgroundColor: theme.colors.surfaceElevated }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: theme.colors.primary, width: `${completeness}%` },
              ]}
            />
          </View>
        </View>
      </PJCard>

      <View style={styles.section}>
        <PJSectionHeader title="Profile details" subtitle="The information shared on your matrimony profile" />
        <PJCard padded={false} style={styles.detailsCard}>
          {details.map((detail, index) => (
            <DetailRow key={detail.label} {...detail} showDivider={index < details.length - 1} />
          ))}
          <View style={styles.aboutBlock}>
            <PJText variant="label">About</PJText>
            <PJText variant="body" tone="secondary">
              {myProfile.about || 'No introduction added yet.'}
            </PJText>
          </View>
        </PJCard>
      </View>

      <View style={styles.section}>
        <PJSectionHeader title="Manage profile" />
        <PJCard padded={false} style={styles.linksCard}>
          {links.map((link, index) => (
            <ProfileLink key={link.route} {...link} showDivider={index < links.length - 1} />
          ))}
        </PJCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  skeletonContent: {
    gap: spacing.xl,
  },
  titleBlock: {
    gap: spacing.xxs,
  },
  headerCard: {
    alignItems: 'center',
    gap: spacing.md,
  },
  headerText: {
    alignItems: 'center',
    gap: spacing.xxs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
  },
  progressBlock: {
    alignSelf: 'stretch',
    gap: spacing.xs,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTrack: {
    height: spacing.xs,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  section: {
    gap: spacing.sm,
  },
  detailsCard: {
    overflow: 'hidden',
  },
  detailRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  aboutBlock: {
    gap: spacing.xs,
    padding: spacing.md,
  },
  linksCard: {
    overflow: 'hidden',
  },
  linkRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  linkIcon: {
    width: spacing.huge,
    height: spacing.huge,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
});
