import { StyleSheet, View } from 'react-native';

import { PJCard } from '@/components/ui/PJCard';
import { PJSkeleton, PJSkeletonCircle } from '@/components/ui/PJSkeleton';
import { spacing, useTheme } from '@/theme';

/** Match/profile feed placeholder mirroring PJProfileCard + PJSectionHeader. */
export function ProfileCardSkeleton({ count = 1 }: { count?: number }) {
  return (
    <View style={styles.stack} accessibilityLabel="Loading profiles">
      {Array.from({ length: count }).map((_, index) => (
        <PJCard key={index} style={styles.card}>
          <PJSkeleton height={190} borderRadius={12} />
          <View style={styles.lines}>
            <PJSkeleton width="55%" height={18} />
            <PJSkeleton width="35%" height={13} />
            <PJSkeleton width="70%" height={13} />
          </View>
          <View style={styles.row}>
            <PJSkeleton width={120} height={36} borderRadius={18} />
            <PJSkeleton width={36} height={36} borderRadius={18} />
          </View>
        </PJCard>
      ))}
    </View>
  );
}

/** Avatar + two-line row list, used for conversations and interests. */
export function RowListSkeleton({ rows = 5, avatarSize = 52 }: { rows?: number; avatarSize?: number }) {
  return (
    <View style={styles.stack} accessibilityLabel="Loading list">
      {Array.from({ length: rows }).map((_, index) => (
        <View key={index} style={styles.rowItem}>
          <PJSkeletonCircle size={avatarSize} />
          <View style={styles.flexLines}>
            <PJSkeleton width="60%" height={15} />
            <PJSkeleton width="85%" height={12} />
          </View>
          <PJSkeleton width={40} height={11} />
        </View>
      ))}
    </View>
  );
}

/** Alternating chat bubbles matching the message thread layout. */
export function MessageThreadSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <View style={styles.messageStack} accessibilityLabel="Loading messages">
      {Array.from({ length: rows }).map((_, index) => (
        <PJSkeleton
          key={index}
          width={index % 2 === 0 ? '62%' : '48%'}
          height={44}
          borderRadius={14}
          style={index % 2 === 0 ? styles.incoming : styles.outgoing}
        />
      ))}
    </View>
  );
}

/** Large circular avatar, name and progress bar for the profile screens. */
export function ProfileHeaderSkeleton() {
  return (
    <PJCard style={styles.headerCard} accessibilityLabel="Loading your profile">
      <PJSkeletonCircle size={96} />
      <PJSkeleton width="45%" height={22} />
      <PJSkeleton width="30%" height={13} />
      <View style={styles.progress}>
        <View style={styles.progressLabels}>
          <PJSkeleton width={110} height={12} />
          <PJSkeleton width={32} height={12} />
        </View>
        <PJSkeleton height={8} borderRadius={4} />
      </View>
    </PJCard>
  );
}

/** Icon + label/value rows for profile details. */
export function DetailRowsSkeleton({ rows = 5 }: { rows?: number }) {
  const theme = useTheme();
  return (
    <PJCard padded={false} accessibilityLabel="Loading details">
      {Array.from({ length: rows }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.detailRow,
            index < rows - 1
              ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border }
              : null,
          ]}>
          <PJSkeletonCircle size={20} />
          <PJSkeleton width={90} height={13} />
          <View style={styles.flexEnd}>
            <PJSkeleton width={120} height={13} />
          </View>
        </View>
      ))}
    </PJCard>
  );
}

/** Label + input pairs matching the edit-profile form. */
export function FormSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <View style={styles.stack} accessibilityLabel="Loading form">
      {Array.from({ length: rows }).map((_, index) => (
        <View key={index} style={styles.field}>
          <PJSkeleton width={100} height={12} />
          <PJSkeleton height={50} borderRadius={12} />
        </View>
      ))}
      <PJSkeleton height={50} borderRadius={12} />
    </View>
  );
}

/** Square grid for the photo management screen. */
export function PhotoGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View style={styles.grid} accessibilityLabel="Loading photographs">
      {Array.from({ length: count }).map((_, index) => (
        <PJSkeleton key={index} width="31%" height={120} borderRadius={12} />
      ))}
    </View>
  );
}

/** Plan cards with title, price, benefits and CTA. */
export function PlanCardsSkeleton({ count = 2 }: { count?: number }) {
  return (
    <View style={styles.stack} accessibilityLabel="Loading membership plans">
      {Array.from({ length: count }).map((_, index) => (
        <PJCard key={index} style={styles.card}>
          <PJSkeleton width="40%" height={20} />
          <PJSkeleton width="30%" height={30} />
          <PJSkeleton width="90%" height={13} />
          <PJSkeleton width="75%" height={13} />
          <PJSkeleton width="60%" height={13} />
          <PJSkeleton height={44} borderRadius={12} />
        </PJCard>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.md,
  },
  lines: {
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  flexLines: {
    flex: 1,
    gap: spacing.xs,
  },
  messageStack: {
    gap: spacing.sm,
    padding: spacing.md,
  },
  incoming: {
    alignSelf: 'flex-start',
  },
  outgoing: {
    alignSelf: 'flex-end',
  },
  headerCard: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  progress: {
    alignSelf: 'stretch',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  flexEnd: {
    flex: 1,
    alignItems: 'flex-end',
  },
  field: {
    gap: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    padding: spacing.md,
  },
});
