import { router, useLocalSearchParams } from 'expo-router';
import { Check, CheckCheck, CircleAlert, MessageCircle, Send } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components/layout/Screen';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJText } from '@/components/ui/PJText';
import { PJTextInput } from '@/components/ui/PJTextInput';
import { useMessages, useSendMessage } from '@/services/queries';
import { layout, radius, spacing, useTheme } from '@/theme';
import type { ChatMessage } from '@/types/chat';

function formatMessageTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatDetailsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const conversationId = id ?? '';
  const messagesQuery = useMessages(conversationId);
  const sendMessage = useSendMessage(conversationId);
  const [draft, setDraft] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const messages = messagesQuery.data ?? [];
  const canSend = conversationId.length > 0 && draft.trim().length > 0 && !sendMessage.isPending;

  const send = () => {
    const text = draft.trim();
    if (!text || !conversationId || sendMessage.isPending) return;

    sendMessage.mutate(text, {
      onError: () => setDraft(text),
    });
    setDraft('');
  };

  return (
    <Screen flush edges={['left', 'right']} contentStyle={styles.screenContent}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {!conversationId ? (
          <View style={styles.state}>
            <PJEmptyState
              icon={CircleAlert}
              title="Conversation unavailable"
              description="No conversation was selected. Return to your messages and choose a conversation."
              actionLabel="Go back"
              onAction={() => router.back()}
            />
          </View>
        ) : messagesQuery.isPending ? (
          <PJLoadingIndicator message="Loading messages" />
        ) : messagesQuery.isError ? (
          <View style={styles.state}>
            <PJEmptyState
              icon={CircleAlert}
              tone="error"
              title="Could not load messages"
              description="Check your connection and try again."
              actionLabel="Try again"
              onAction={() => {
                void messagesQuery.refetch();
              }}
            />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(message) => message.id}
            renderItem={({ item }) => <MessageBubble message={item} />}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[styles.messagesContent, messages.length === 0 ? styles.emptyListContent : null]}
            ListHeaderComponent={
              <PJText variant="caption" tone="secondary" align="center" style={styles.previewCaption}>
                Preview: messages are stored locally on this device only
              </PJText>
            }
            ListEmptyComponent={
              <View style={styles.state}>
                <PJEmptyState
                  icon={MessageCircle}
                  title="No messages yet"
                  description="Send a message to begin this local preview conversation."
                />
              </View>
            }
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          />
        )}

        <View
          style={[
            styles.composer,
            {
              backgroundColor: theme.colors.surface,
              borderTopColor: theme.colors.border,
              paddingBottom: Math.max(insets.bottom, spacing.sm),
            },
          ]}>
          <View style={styles.composerRow}>
            <View style={styles.inputContainer}>
              <PJTextInput
                label="Message"
                value={draft}
                onChangeText={(text) => {
                  setDraft(text);
                  if (sendMessage.isError) sendMessage.reset();
                }}
                placeholder="Write a message"
                multiline
                maxLength={2000}
                editable={conversationId.length > 0 && !sendMessage.isPending}
                returnKeyType="send"
                onSubmitEditing={send}
                style={styles.messageInput}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send message"
              accessibilityState={{ disabled: !canSend, busy: sendMessage.isPending }}
              disabled={!canSend}
              onPress={send}
              style={({ pressed }) => [
                styles.sendButton,
                { backgroundColor: theme.colors.primary },
                !canSend ? styles.sendButtonDisabled : null,
                pressed && canSend ? styles.sendButtonPressed : null,
              ]}>
              <Send size={layout.iconLg} color={theme.colors.textOnPrimary} />
            </Pressable>
          </View>
          {sendMessage.isError ? (
            <PJText variant="caption" tone="error" accessibilityRole="alert" style={styles.composerError}>
              Message could not be sent. Please try again.
            </PJText>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const theme = useTheme();
  const textColor = message.outgoing ? theme.colors.textOnPrimary : theme.colors.textPrimary;
  const secondaryTextColor = message.outgoing ? theme.colors.textOnPrimary : theme.colors.textSecondary;
  const DeliveryIcon = message.status === 'sent' ? Check : CheckCheck;

  return (
    <View style={[styles.messageContainer, message.outgoing ? styles.outgoingContainer : styles.incomingContainer]}>
      <View
        style={[
          styles.bubble,
          message.outgoing ? styles.outgoingBubble : styles.incomingBubble,
          { backgroundColor: message.outgoing ? theme.colors.primary : theme.colors.surfaceElevated },
        ]}>
        <PJText variant="body" style={{ color: textColor }}>
          {message.text}
        </PJText>
        <View style={styles.messageMeta}>
          <PJText variant="caption" style={[styles.messageTime, { color: secondaryTextColor }]}>
            {formatMessageTime(message.sentAt)}
          </PJText>
          {message.outgoing ? (
            <View accessible accessibilityLabel={`Delivery status: ${message.status}`}>
              <DeliveryIcon size={layout.iconSm} color={secondaryTextColor} />
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screenContent: {
    paddingVertical: spacing.none,
  },
  state: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPadding,
  },
  messagesContent: {
    flexGrow: 1,
    padding: layout.screenPadding,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  previewCaption: {
    marginBottom: spacing.md,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  outgoingContainer: {
    justifyContent: 'flex-end',
  },
  incomingContainer: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    gap: spacing.xxs,
  },
  outgoingBubble: {
    borderBottomRightRadius: spacing.xxs,
  },
  incomingBubble: {
    borderBottomLeftRadius: spacing.xxs,
  },
  messageMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xxs,
  },
  messageTime: {
    opacity: 0.8,
  },
  composer: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  inputContainer: {
    flex: 1,
  },
  messageInput: {
    minHeight: layout.minTouchTarget,
    maxHeight: 120,
    paddingVertical: spacing.xs,
  },
  sendButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerError: {
    marginTop: spacing.xs,
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
  sendButtonPressed: {
    opacity: 0.8,
  },
});
