import { router } from 'expo-router';
import { CircleAlert, MessageCircle } from 'lucide-react-native';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJAvatar } from '@/components/ui/PJAvatar';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJSectionHeader } from '@/components/ui/PJSectionHeader';
import { PJText } from '@/components/ui/PJText';
import { useConversations } from '@/services/queries';
import { layout, radius, spacing, useTheme } from '@/theme';
import type { Conversation } from '@/types/chat';

function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const elapsedMilliseconds = Math.max(0, Date.now() - date.getTime());
  const elapsedMinutes = Math.floor(elapsedMilliseconds / 60_000);

  if (elapsedMinutes < 1) return 'Now';
  if (elapsedMinutes < 60) return `${elapsedMinutes}m`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours}h`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) return `${elapsedDays}d`;

  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function ChatListScreen() {
  const conversationsQuery = useConversations();
  const conversations = conversationsQuery.data ?? [];

  return (
    <Screen>
      <PJSectionHeader title="Messages" subtitle="Conversations with your mutual connections" />

      <View style={styles.content}>
        {conversationsQuery.isPending ? (
          <PJLoadingIndicator message="Loading conversations" />
        ) : conversationsQuery.isError ? (
          <View style={styles.state}>
            <PJEmptyState
              icon={CircleAlert}
              tone="error"
              title="Could not load conversations"
              description="Check your connection and try again."
              actionLabel="Try again"
              onAction={() => {
                void conversationsQuery.refetch();
              }}
            />
          </View>
        ) : (
          <FlatList
            data={conversations}
            keyExtractor={(conversation) => conversation.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.state}>
                <PJEmptyState
                  icon={MessageCircle}
                  title="No conversations yet"
                  description="Chats start after you and another member form a mutual connection."
                />
              </View>
            }
            renderItem={({ item }) => <ConversationRow conversation={item} />}
          />
        )}
      </View>

      <PJText variant="caption" tone="secondary" align="center" style={styles.previewCaption}>
        Preview: messages are stored locally on this device only
      </PJText>
    </Screen>
  );
}

function ConversationRow({ conversation }: { conversation: Conversation }) {
  const theme = useTheme();
  const unreadLabel = conversation.unreadCount > 0 ? `, ${conversation.unreadCount} unread messages` : '';
  const onlineLabel = conversation.online ? ', online' : '';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open conversation with ${conversation.name}${onlineLabel}${unreadLabel}`}
      onPress={() => router.push(`/chat/${conversation.id}`)}
      style={({ pressed }) => [
        styles.conversationRow,
        {
          backgroundColor: pressed ? theme.colors.surfaceElevated : theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}>
      <View style={styles.avatarContainer}>
        <PJAvatar uri={conversation.photoUrl} name={conversation.name} verified={conversation.verified} size="lg" />
        {conversation.online ? (
          <View
            style={[
              styles.onlineDot,
              { backgroundColor: theme.colors.success, borderColor: theme.colors.surface },
            ]}
          />
        ) : null}
      </View>

      <View style={styles.conversationContent}>
        <View style={styles.nameRow}>
          <PJText variant="bodyLarge" weight="semibold" numberOfLines={1} style={styles.name}>
            {conversation.name}
          </PJText>
          <PJText variant="caption" tone="secondary">
            {formatRelativeTime(conversation.lastMessageAt)}
          </PJText>
        </View>

        <View style={styles.messageRow}>
          <PJText variant="body" tone="secondary" numberOfLines={1} style={styles.lastMessage}>
            {conversation.lastMessage || 'No messages yet'}
          </PJText>
          {conversation.unreadCount > 0 ? (
            <View
              accessibilityLabel={`${conversation.unreadCount} unread messages`}
              style={[styles.unreadPill, { backgroundColor: theme.colors.primary }]}>
              <PJText
                variant="caption"
                weight="semibold"
                align="center"
                style={{ color: theme.colors.textOnPrimary }}>
                {conversation.unreadCount}
              </PJText>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  state: {
    flex: 1,
    justifyContent: 'center',
  },
  listContent: {
    flexGrow: 1,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  conversationRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  avatarContainer: {
    width: 64,
    height: 64,
  },
  onlineDot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: spacing.sm,
    height: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  conversationContent: {
    flex: 1,
    gap: spacing.xxs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  name: {
    flex: 1,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  lastMessage: {
    flex: 1,
  },
  unreadPill: {
    minWidth: spacing.xl,
    minHeight: spacing.xl,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCaption: {
    paddingTop: spacing.xs,
  },
});
