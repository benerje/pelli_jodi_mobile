import { Building2, FileText, Heart, Lock, Plus, Settings, Users, Wallet } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { BusinessLogo, CoBrand, StatusPill, UsageBar, VerificationBadge } from '@/features/partner/components/BusinessIdentity';
import { usePartnerDashboard } from '@/features/partner/api';
import { usePartnerLogout } from '@/features/partner/api';
import { usePartnerStore } from '@/store/partnerStore';
import { formatINR, formatNumber, timeAgo } from '@/features/partner/utils/format';
import { layout, radius, spacing, useTheme } from '@/theme';
import { router } from 'expo-router';

export function PartnerDashboardScreen() {
  const theme = useTheme();
  const partner = usePartnerStore((state) => state.partner);
  const dashboard = usePartnerDashboard();
  const logout = usePartnerLogout();

  if (dashboard.isPending) {
    return (
      <Screen scroll>
        <PJLoadingIndicator message="Loading your dashboard…" />
      </Screen>
    );
  }

  if (dashboard.isError || !dashboard.data) {
    return (
      <Screen scroll>
        <PJEmptyState
          icon={Building2}
          tone="error"
          title="We couldn’t load your dashboard"
          description={dashboard.error?.message ?? 'Please try again.'}
          actionLabel="Retry"
          onAction={() => void dashboard.refetch()}
        />
      </Screen>
    );
  }

  const data = dashboard.data;
  const business = data.business;

  const stats = [
    { label: 'Total profiles', value: data.stats.total_profiles, icon: Users },
    { label: 'Active', value: data.stats.active_profiles, icon: FileText },
    { label: 'Locked', value: data.stats.locked_profiles, icon: Lock },
    { label: 'Drafts', value: data.stats.draft_profiles, icon: FileText },
    { label: 'Profile views', value: data.stats.profile_views, icon: Users },
    { label: 'Monthly views', value: data.stats.monthly_profile_views, icon: Users },
    { label: 'Interests', value: data.stats.interests_received, icon: Heart },
    { label: 'Contact requests', value: data.stats.contact_requests, icon: Wallet },
  ];

  const quickActions = [
    { label: 'Add profile', icon: Plus, onPress: () => router.push('/partner/profiles/new') },
    { label: 'My profiles', icon: Users, onPress: () => router.push('/partner/profiles') },
    { label: 'Interests', icon: Heart, onPress: () => router.push('/partner/interests') },
    { label: 'Business', icon: Building2, onPress: () => router.push('/partner/business') },
    { label: 'Plans', icon: Wallet, onPress: () => router.push('/partner/subscription') },
    { label: 'Settings', icon: Settings, onPress: () => router.push('/partner/settings') },
  ];

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <BusinessLogo uri={business.logo_url || partner?.logo_url} name={business.business_name} size={56} shape="rounded" />
        <View style={styles.headerBody}>
          <View style={styles.nameRow}>
            <PJText variant="h2" numberOfLines={1} style={styles.flex}>
              {business.business_name}
            </PJText>
            <VerificationBadge verified={business.verified} showLabel />
          </View>
          <PJText variant="caption" tone="secondary">
            {business.owner_name || partner?.owner_name} · {partner?.business_location || 'Business location'}
          </PJText>
          <CoBrand name={business.business_name} logoUrl={business.logo_url} size={16} />
        </View>
      </View>

      <View style={styles.quickActions}>
        {quickActions.map((action) => (
          <Pressable
            key={action.label}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={action.onPress}
            style={({ pressed }) => [
              styles.quickAction,
              { backgroundColor: pressed ? theme.colors.surfaceElevated : theme.colors.surface, borderColor: theme.colors.border },
            ]}>
            <View style={[styles.quickActionIcon, { backgroundColor: theme.colors.surfaceElevated }]}>
              <action.icon size={layout.iconLg} color={theme.colors.primary} strokeWidth={1.75} />
            </View>
            <PJText variant="caption" weight="semibold" align="center">
              {action.label}
            </PJText>
          </Pressable>
        ))}
      </View>

      <View style={styles.statsGrid}>
        {stats.map((stat) => (
          <PJCard key={stat.label} padded style={styles.statCard}>
            <PJText variant="caption" tone="secondary">
              {stat.label}
            </PJText>
            <PJText variant="h3">{formatNumber(stat.value)}</PJText>
          </PJCard>
        ))}
      </View>

      <PJCard padded elevated style={styles.section}>
        <PJText variant="h3">Plan usage</PJText>
        <PJText variant="caption" tone="secondary">
          {data.subscription.plan.name} · {data.subscription.status}
        </PJText>
        <View style={styles.usageList}>
          <UsageBar label="Profiles" meter={data.usage.profiles} />
          <UsageBar label="Active profiles" meter={data.usage.active_profiles} />
          <UsageBar label="Monthly views" meter={data.usage.monthly_profile_views} />
          <UsageBar label="Contact requests" meter={data.usage.monthly_contact_requests} />
        </View>
      </PJCard>

      {data.top_profiles.length > 0 ? (
        <PJCard padded elevated style={styles.section}>
          <PJText variant="h3">Top profiles</PJText>
          <View style={styles.topProfiles}>
            {data.top_profiles.map((profile) => (
              <View key={profile.id} style={styles.topProfileRow}>
                <BusinessLogo uri={profile.primary_photo?.url ?? null} name={profile.full_name} size={40} />
                <View style={styles.topProfileBody}>
                  <PJText variant="body" weight="semibold" numberOfLines={1}>
                    {profile.full_name}
                  </PJText>
                  <PJText variant="caption" tone="secondary" numberOfLines={1}>
                    {profile.city}, {profile.state} · {profile.profile_views} views
                  </PJText>
                </View>
                <StatusPill status={profile.status} isLocked={profile.is_locked} />
              </View>
            ))}
          </View>
        </PJCard>
      ) : null}

      {data.recent_activity.length > 0 ? (
        <PJCard padded elevated style={styles.section}>
          <PJText variant="h3">Recent activity</PJText>
          <View style={styles.activityList}>
            {data.recent_activity.slice(0, 8).map((item) => (
              <View key={item.id} style={[styles.activityRow, { borderBottomColor: theme.colors.border }]}>
                <PJText variant="body" numberOfLines={2} style={styles.flex}>
                  {item.description}
                </PJText>
                <PJText variant="caption" tone="secondary">
                  {timeAgo(item.created_at)}
                </PJText>
              </View>
            ))}
          </View>
        </PJCard>
      ) : null}

      <PJButton
        label="Sign out of partner portal"
        variant="ghost"
        fullWidth
        loading={logout.isPending}
        onPress={() => {
          logout.mutate(undefined, {
            onSuccess: () => router.replace('/partner/login'),
          });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  headerBody: {
    flex: 1,
    gap: spacing.xs,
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
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  quickAction: {
    flexBasis: '30%',
    flexGrow: 1,
    minHeight: 88,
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statCard: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: spacing.xxs,
  },
  section: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  usageList: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  topProfiles: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  topProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  topProfileBody: {
    flex: 1,
    gap: 2,
  },
  activityList: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
});
