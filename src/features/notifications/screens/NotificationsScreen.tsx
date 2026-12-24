import { BellOff, CircleAlert, Heart, LockKeyhole, MessageCircle, Sparkles, type LucideIcon } from 'lucide-react-native';
import { FlatList, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJCard } from '@/components/ui/PJCard';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { RowListSkeleton } from '@/components/ui/skeletons';
import { PJSectionHeader } from '@/components/ui/PJSectionHeader';
import { PJText } from '@/components/ui/PJText';
import { useMarkNotificationsRead, useNotifications } from '@/services/queries';
import { layout, radius, spacing, useTheme } from '@/theme';
import type { AppNotification, NotificationKind } from '@/types/notification';

const NOTIFICATION_ICONS: Record<NotificationKind, LucideIcon> = {
  interest: Heart,
  interest_accepted: Heart,
  message: MessageCircle,
  photo_request: LockKeyhole,
  photo_approved: LockKeyhole,
  recommendation: Sparkles,
};

function formatRelativeTime(isoDate: string): string {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) {
    return 'Recently';
  }

  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (elapsedSeconds < 60) {
    return 'Just now';
  }

  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  if (elapsedMinutes < 60) {
    return `${elapsedMinutes}m ago`;
  }

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) {
    return `${elapsedHours}h ago`;
  }

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) {
    return `${elapsedDays}d ago`;
  }

  return new Date(timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function NotificationRow({ notification }: { notification: AppNotification }) {
  const theme = useTheme();
  const Icon = NOTIFICATION_ICONS[notification.kind];

  return (
    <PJCard
      style={[
        styles.notificationCard,
        notification.read ? null : { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.primary },
      ]}>
      <View style={[styles.iconContainer, { backgroundColor: theme.colors.surface }]}>
        <Icon size={layout.iconMd} color={theme.colors.primary} />
      </View>
      <View style={styles.notificationContent}>
        <View style={styles.titleRow}>
          <PJText variant="bodyLarge" weight="semibold" style={styles.flex}>
            {notification.title}
          </PJText>
          {!notification.read ? (
            <View
              accessibilityLabel="Unread notification"
              style={[styles.unreadDot, { backgroundColor: theme.colors.primary }]}
            />
          ) : null}
        </View>
        <PJText variant="body" tone="secondary">
          {notification.body}
        </PJText>
        <PJText variant="caption" tone="secondary">
          {formatRelativeTime(notification.createdAt)}
        </PJText>
      </View>
    </PJCard>
  );
}

export function NotificationsScreen() {
  const { data: notifications, error, isError, isLoading, refetch } = useNotifications();
  const markNotificationsRead = useMarkNotificationsRead();
  const unreadCount = notifications?.filter((notification) => !notification.read).length ?? 0;

  if (isLoading) {
    return (
      <Screen contentStyle={styles.listContent}>
        <RowListSkeleton rows={5} avatarSize={40} />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen>
        <PJEmptyState
          icon={CircleAlert}
          tone="error"
          title="We couldn't load notifications"
          description={error?.message ?? 'Please try again.'}
          actionLabel="Retry"
          onAction={() => void refetch()}
        />
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.screenContent}>
      <PJSectionHeader
        title="Recent updates"
        subtitle={unreadCount > 0 ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}` : 'You are all caught up'}
        actionLabel={unreadCount > 0 && !markNotificationsRead.isPending ? 'Mark all read' : undefined}
        onAction={unreadCount > 0 ? () => markNotificationsRead.mutate() : undefined}
      />

      {markNotificationsRead.isPending ? (
        <PJText variant="caption" tone="secondary" accessibilityLiveRegion="polite">
          Marking all notifications as read…
        </PJText>
      ) : null}
      {markNotificationsRead.isSuccess ? (
        <PJText variant="caption" tone="success" accessibilityLiveRegion="polite">
          All notifications marked as read.
        </PJText>
      ) : null}
      {markNotificationsRead.error ? (
        <PJText variant="body" tone="error" accessibilityLiveRegion="polite">
          {markNotificationsRead.error.message}
        </PJText>
      ) : null}

      <FlatList
        data={notifications ?? []}
        keyExtractor={(notification) => notification.id}
        renderItem={({ item }: { item: AppNotification }) => <NotificationRow notification={item} />}
        contentContainerStyle={[styles.listContent, notifications?.length ? null : styles.emptyListContent]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <PJEmptyState
            icon={BellOff}
            title="No notifications yet"
            description="New interests, messages and photo requests will appear here."
          />
        }
        ListFooterComponent={
          <PJText variant="caption" tone="secondary">
            Push notifications are not enabled in this build. New interests, messages and photo requests appear here.
          </PJText>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    gap: spacing.sm,
  },
  listContent: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  notificationCard: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  iconContainer: {
    width: spacing.huge,
    height: spacing.huge,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
    gap: spacing.xxs,
  },
  titleRow: {
    minHeight: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  unreadDot: {
    width: spacing.xs,
    height: spacing.xs,
    borderRadius: radius.pill,
  },
  flex: {
    flex: 1,
  },
});
