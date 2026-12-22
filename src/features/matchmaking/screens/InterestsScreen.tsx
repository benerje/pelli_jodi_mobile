import { router } from 'expo-router';
import { Bookmark, Check, CircleAlert, Heart, HeartHandshake, MessageCircle } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJButton } from '@/components/ui/PJButton';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJProfileCard } from '@/components/ui/PJProfileCard';
import { PJSectionHeader } from '@/components/ui/PJSectionHeader';
import { PJText } from '@/components/ui/PJText';
import {
  useAcceptInterest,
  useConversations,
  useInterests,
  useShortlisted,
  useToggleShortlist,
} from '@/services/queries';
import { layout, radius, spacing, useTheme } from '@/theme';
import type { MatchProfile } from '@/types/profile';

const TABS = [
  { key: 'received', label: 'Received' },
  { key: 'sent', label: 'Sent' },
  { key: 'shortlisted', label: 'Shortlisted' },
] as const;

type InterestTab = (typeof TABS)[number]['key'];

const EMPTY_COPY: Record<InterestTab, { title: string; description: string }> = {
  received: {
    title: 'No interests yet',
    description: 'Interests you receive will appear here so you can respond thoughtfully.',
  },
  sent: {
    title: 'No sent interests',
    description: 'Interests you send to other profiles will appear here.',
  },
  shortlisted: {
    title: 'No shortlisted profiles',
    description: 'Save profiles to your shortlist to find them quickly later.',
  },
};

export function InterestsScreen() {
  const theme = useTheme();
  const [selectedTab, setSelectedTab] = useState<InterestTab>('received');
  const receivedQuery = useInterests('received');
  const sentQuery = useInterests('sent');
  const shortlistedQuery = useShortlisted();
  const conversationsQuery = useConversations();
  const acceptInterest = useAcceptInterest();
  const toggleShortlist = useToggleShortlist();

  const activeQuery = selectedTab === 'received' ? receivedQuery : selectedTab === 'sent' ? sentQuery : shortlistedQuery;
  const profiles = activeQuery.data ?? [];
  const emptyCopy = EMPTY_COPY[selectedTab];

  const accept = (profileId: string) => {
    if (!acceptInterest.isPending) {
      acceptInterest.mutate(profileId);
    }
  };

  const toggleShortlistForProfile = (profileId: string) => {
    if (!toggleShortlist.isPending) {
      toggleShortlist.mutate(profileId);
    }
  };

  return (
    <Screen>
      <PJSectionHeader title="Interests" subtitle="Respond, review and reconnect" />

      <View
        accessibilityRole="tablist"
        accessibilityLabel="Interest lists"
        style={[styles.segmentedControl, { backgroundColor: theme.colors.surfaceElevated }]}>
        {TABS.map((tab) => {
          const selected = selectedTab === tab.key;

          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
              onPress={() => setSelectedTab(tab.key)}
              style={({ pressed }) => [
                styles.segment,
                { backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceElevated },
                pressed ? styles.segmentPressed : null,
              ]}>
              <PJText
                variant="label"
                weight="semibold"
                numberOfLines={1}
                style={{ color: selected ? theme.colors.textOnPrimary : theme.colors.textPrimary }}>
                {tab.label}
              </PJText>
            </Pressable>
          );
        })}
      </View>

      {acceptInterest.isError || toggleShortlist.isError ? (
        <PJText variant="caption" tone="error" align="center" accessibilityRole="alert" style={styles.mutationError}>
          That update did not work. Please try again.
        </PJText>
      ) : null}

      <View style={styles.content}>
        {activeQuery.isPending ? (
          <PJLoadingIndicator message={`Loading ${selectedTab} profiles`} />
        ) : activeQuery.isError ? (
          <View style={styles.state}>
            <PJEmptyState
              icon={CircleAlert}
              tone="error"
              title="Could not load profiles"
              description="Check your connection and try again."
              actionLabel="Try again"
              onAction={() => {
                void activeQuery.refetch();
              }}
            />
          </View>
        ) : (
          <FlatList
            data={profiles}
            keyExtractor={(profile) => profile.id}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.state}>
                <PJEmptyState icon={Heart} title={emptyCopy.title} description={emptyCopy.description} />
              </View>
            }
            renderItem={({ item: profile }) => {
              const conversationId = conversationsQuery.data?.find(
                (conversation) => conversation.profileId === profile.id
              )?.id;

              return (
                <InterestProfileItem
                  profile={profile}
                  tab={selectedTab}
                  conversationId={conversationId}
                  accepting={acceptInterest.isPending && acceptInterest.variables === profile.id}
                  shortlisting={toggleShortlist.isPending && toggleShortlist.variables === profile.id}
                  onAccept={accept}
                  onToggleShortlist={toggleShortlistForProfile}
                />
              );
            }}
          />
        )}
      </View>
    </Screen>
  );
}

type InterestProfileItemProps = {
  profile: MatchProfile;
  tab: InterestTab;
  conversationId?: string;
  accepting: boolean;
  shortlisting: boolean;
  onAccept: (profileId: string) => void;
  onToggleShortlist: (profileId: string) => void;
};

function InterestProfileItem({
  profile,
  tab,
  conversationId,
  accepting,
  shortlisting,
  onAccept,
  onToggleShortlist,
}: InterestProfileItemProps) {
  return (
    <View style={styles.profileItem}>
      <PJProfileCard
        profile={profile}
        compact
        onPress={() => router.push(`/profile/${profile.id}`)}
        onInterestPress={() => {
          if (profile.interestStatus === 'received') {
            onAccept(profile.id);
          }
        }}
        onShortlistPress={() => onToggleShortlist(profile.id)}
      />

      <View style={styles.profileActions}>
        {tab === 'received' && profile.interestStatus === 'received' ? (
          <PJButton
            label="Accept"
            accessibilityLabel={`Accept ${profile.name}'s interest`}
            icon={HeartHandshake}
            loading={accepting}
            fullWidth
            style={styles.actionButton}
            onPress={() => onAccept(profile.id)}
          />
        ) : null}

        {tab === 'received' && profile.interestStatus === 'connected' ? (
          <>
            <PJButton
              label="Connected"
              icon={Check}
              variant="secondary"
              disabled
              fullWidth
              style={styles.actionButton}
            />
            {conversationId ? (
              <PJButton
                label="Message"
                icon={MessageCircle}
                fullWidth
                style={styles.actionButton}
                onPress={() => router.push(`/chat/${conversationId}`)}
              />
            ) : null}
          </>
        ) : null}

        {tab === 'sent' ? (
          <PJButton
            label="Interest sent"
            icon={Check}
            variant="outline"
            disabled
            fullWidth
            style={styles.actionButton}
          />
        ) : null}

        {tab === 'shortlisted' ? (
          <PJButton
            label="Remove from shortlist"
            accessibilityLabel={`Remove ${profile.name} from shortlist`}
            icon={Bookmark}
            variant="outline"
            loading={shortlisting}
            fullWidth
            style={styles.actionButton}
            onPress={() => onToggleShortlist(profile.id)}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  segmentedControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    marginTop: spacing.md,
    padding: spacing.xxs,
    borderRadius: radius.pill,
  },
  segment: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentPressed: {
    opacity: 0.8,
  },
  mutationError: {
    marginTop: spacing.sm,
  },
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
    paddingBottom: spacing.xl,
  },
  profileItem: {
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  profileActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionButton: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
});
