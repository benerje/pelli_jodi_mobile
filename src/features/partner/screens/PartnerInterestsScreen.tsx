import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Heart } from 'lucide-react-native';
import { useState } from 'react';

import { Screen } from '@/components/layout/Screen';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { BusinessLogo } from '@/features/partner/components/BusinessIdentity';
import { usePartnerInterests, useRespondPartnerInterest } from '@/features/partner/api';
import { timeAgo } from '@/features/partner/utils/format';
import { layout, radius, spacing, useTheme } from '@/theme';

const TABS = [
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'declined', label: 'Declined' },
  { value: '', label: 'All' },
];

export function PartnerInterestsScreen() {
  const theme = useTheme();
  const [tab, setTab] = useState('pending');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const interests = usePartnerInterests(tab, page);
  const respond = useRespondPartnerInterest();

  const items = interests.data?.data ?? [];
  const meta = interests.data?.meta;

  const handleRespond = (interestId: string, action: 'accept' | 'decline') => {
    respond.mutate(
      { interestId, action },
      {
        onSuccess: () => setNotice({ tone: 'success', message: `Interest ${action}ed.` }),
        onError: (error) => setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Could not respond.' }),
      }
    );
  };

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <PJText variant="h1">Interests & Enquiries</PJText>
        <PJText variant="body" tone="secondary">
          Review members who expressed interest in your profiles.
        </PJText>
      </View>

      {notice ? <PJNotice tone={notice.tone} message={notice.message} onDismiss={() => setNotice(null)} /> : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {TABS.map((item) => (
          <Pressable
            key={item.value || 'all'}
            accessibilityRole="button"
            onPress={() => {
              setTab(item.value);
              setPage(1);
            }}
            style={[
              styles.tab,
              {
                backgroundColor: tab === item.value ? theme.colors.primary : theme.colors.surface,
                borderColor: tab === item.value ? theme.colors.primary : theme.colors.border,
              },
            ]}>
            <PJText variant="label" style={{ color: tab === item.value ? theme.colors.textOnPrimary : theme.colors.textPrimary }}>
              {item.label}
            </PJText>
          </Pressable>
        ))}
      </ScrollView>

      {interests.isPending ? (
        <PJLoadingIndicator message="Loading interests…" />
      ) : interests.isError ? (
        <PJEmptyState
          icon={Heart}
          tone="error"
          title="We couldn’t load interests"
          description={interests.error.message}
          actionLabel="Try again"
          onAction={() => void interests.refetch()}
        />
      ) : items.length === 0 ? (
        <PJEmptyState icon={Heart} title="No interests yet" description="New enquiries will appear here." />
      ) : (
        <View style={styles.list}>
          {items.map((item) => {
            const sender = item.sender;
            const isPending = item.status === 'pending';
            return (
              <PJCard key={item.id} padded style={styles.card} elevated>
                <View style={styles.row}>
                  <BusinessLogo uri={sender?.primary_photo?.url ?? null} name={sender?.full_name ?? 'Member'} size={52} />
                  <View style={styles.body}>
                    <PJText variant="bodyLarge" weight="semibold" numberOfLines={1}>
                      {sender?.full_name ?? 'Member'}
                    </PJText>
                    <PJText variant="caption" tone="secondary" numberOfLines={1}>
                      {sender?.age ? `${sender.age} yrs` : ''} · {sender?.city}, {sender?.state}
                    </PJText>
                    <PJText variant="caption" tone="secondary" numberOfLines={1}>
                      {sender?.highest_education} · {sender?.occupation}
                    </PJText>
                    <PJText variant="caption" tone="secondary">
                      For profile: {item.profile.full_name} · {timeAgo(item.created_at)}
                    </PJText>
                  </View>
                </View>
                {item.message ? (
                  <PJText variant="body" tone="secondary" style={styles.message}>
                    “{item.message}”
                  </PJText>
                ) : null}
                {isPending ? (
                  <View style={styles.actions}>
                    <PJButton
                      label="Accept"
                      loading={respond.isPending}
                      onPress={() => handleRespond(item.id, 'accept')}
                      style={{ flex: 1 }}
                    />
                    <PJButton
                      label="Decline"
                      variant="outline"
                      loading={respond.isPending}
                      onPress={() => handleRespond(item.id, 'decline')}
                      style={{ flex: 1 }}
                    />
                  </View>
                ) : (
                  <PJText variant="caption" weight="semibold" tone={item.status === 'accepted' ? 'success' : 'secondary'}>
                    {item.status.toUpperCase()}
                  </PJText>
                )}
              </PJCard>
            );
          })}

          {meta && meta.page < meta.total_pages ? (
            <PJButton
              label="Load more"
              variant="outline"
              fullWidth
              onPress={() => setPage((value) => value + 1)}
            />
          ) : null}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  tabRow: {
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  tab: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  card: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  message: {
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
