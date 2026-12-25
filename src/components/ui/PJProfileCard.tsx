import { router } from 'expo-router';
import { Bookmark, GraduationCap, MapPin, Briefcase } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { layout, radius, spacing, useTheme } from '@/theme';
import type { MatchProfile } from '@/types/profile';

import { PJCard } from './PJCard';
import { PJInterestButton } from './PJInterestButton';
import { PJProfileImage } from './PJProfileImage';
import { PJText } from './PJText';
import { PJVerifiedBadge } from './PJVerifiedBadge';
import { CoBrand } from '@/features/partner/components/BusinessIdentity';

export type PJProfileCardProps = {
  profile: MatchProfile;
  onPress: () => void;
  onInterestPress: () => void;
  onShortlistPress: () => void;
  /** Horizontal layout for interest, shortlist and chat-adjacent lists. */
  compact?: boolean;
};

export function PJProfileCard({ profile, onPress, onInterestPress, onShortlistPress, compact = false }: PJProfileCardProps) {
  const theme = useTheme();
  const { colors } = theme;

  const shortlistButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={profile.shortlisted ? `Remove ${profile.name} from shortlist` : `Shortlist ${profile.name}`}
      accessibilityState={{ selected: profile.shortlisted }}
      onPress={onShortlistPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.shortlist,
        { borderColor: colors.border, backgroundColor: colors.surface },
        pressed ? { backgroundColor: colors.surfaceElevated } : null,
      ]}>
      <Bookmark
        size={layout.iconMd}
        color={profile.shortlisted ? colors.accent : colors.secondary}
        fill={profile.shortlisted ? colors.accent : 'transparent'}
      />
    </Pressable>
  );

  if (compact) {
    return (
      <PJCard padded={false} style={styles.compactCard}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View ${profile.name}'s profile`}
          onPress={onPress}
          style={({ pressed }) => [styles.compactRow, pressed ? { opacity: 0.9 } : null]}>
          <PJProfileImage uri={profile.photoUrl} locked={profile.photosPrivate} width={92} height={116} borderRadius={radius.sm} />
          <View style={styles.compactContent}>
            <View style={styles.nameRow}>
              <PJText variant="bodyLarge" weight="semibold" numberOfLines={1} style={styles.flex}>
                {profile.name}, {profile.age}
              </PJText>
              <PJVerifiedBadge verified={profile.verified} />
            </View>
            <PJText variant="caption" tone="secondary" numberOfLines={1}>
              {profile.height} · {profile.location}
            </PJText>
            <PJText variant="caption" tone="secondary" numberOfLines={1}>
              {profile.education}
            </PJText>
            <PJText variant="caption" tone="secondary" numberOfLines={1}>
              {profile.occupation}
            </PJText>
            {profile.business ? (
              <CoBrand
                name={profile.business.name}
                logoUrl={profile.business.logoUrl}
                size={14}
                onPress={() => router.push({ pathname: '/businesses/[businessId]', params: { businessId: profile.business!.id } })}
              />
            ) : null}
          </View>
          {shortlistButton}
        </Pressable>
      </PJCard>
    );
  }

  return (
    <PJCard padded={false} style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={`View ${profile.name}'s profile`} onPress={onPress}>
        <PJProfileImage uri={profile.photoUrl} locked={profile.photosPrivate} height={340} borderRadius={radius.card} />
      </Pressable>
      <View style={styles.content}>
        <View style={styles.nameRow}>
          <PJText variant="h3" numberOfLines={1} style={styles.flex}>
            {profile.name}, {profile.age}
          </PJText>
          <PJVerifiedBadge verified={profile.verified} showLabel />
        </View>

        <View style={styles.meta}>
          <MetaRow icon={MapPin} text={`${profile.height} · ${profile.location}`} />
          <MetaRow icon={GraduationCap} text={profile.education} />
          <MetaRow icon={Briefcase} text={profile.occupation} />
        </View>

        {profile.business ? (
          <CoBrand
            name={profile.business.name}
            logoUrl={profile.business.logoUrl}
            size={16}
            onPress={() => router.push({ pathname: '/businesses/[businessId]', params: { businessId: profile.business!.id } })}
          />
        ) : null}

        <PJText variant="body" tone="secondary" numberOfLines={2}>
          {profile.introduction}
        </PJText>

        <View style={styles.actions}>
          <View style={styles.flex}>
            <PJInterestButton status={profile.interestStatus} onPress={onInterestPress} />
          </View>
          {shortlistButton}
        </View>
      </View>
    </PJCard>
  );
}

function MetaRow({ icon: Icon, text }: { icon: typeof MapPin; text: string }) {
  const theme = useTheme();

  return (
    <View style={styles.metaRow}>
      <Icon size={layout.iconSm} color={theme.colors.secondary} />
      <PJText variant="body" tone="secondary" numberOfLines={1} style={styles.flex}>
        {text}
      </PJText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  compactCard: {
    overflow: 'hidden',
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xs,
  },
  compactContent: {
    flex: 1,
    gap: 3,
  },
  content: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  meta: {
    gap: spacing.xxs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xxs,
  },
  shortlist: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
});
