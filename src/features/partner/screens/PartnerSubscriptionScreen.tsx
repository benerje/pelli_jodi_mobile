import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Wallet as WalletIcon } from 'lucide-react-native';
import { useState } from 'react';

import { Screen } from '@/components/layout/Screen';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { UsageBar } from '@/features/partner/components/BusinessIdentity';
import { usePartnerPlans, useChangePartnerPlan } from '@/features/partner/api';
import { formatINR } from '@/features/partner/utils/format';
import { layout, radius, spacing, useTheme } from '@/theme';

export function PartnerSubscriptionScreen() {
  const theme = useTheme();
  const plans = usePartnerPlans();
  const change = useChangePartnerPlan();
  const [notice, setNotice] = useState<{ tone: 'success' | 'error' | 'info'; message: string } | null>(null);

  if (plans.isPending) {
    return (
      <Screen scroll>
        <PJLoadingIndicator message="Loading plans…" />
      </Screen>
    );
  }

  if (plans.isError || !plans.data) {
    return (
      <Screen scroll>
        <PJEmptyState
          icon={WalletIcon}
          tone="error"
          title="We couldn’t load plans"
          description={plans.error?.message ?? 'Please try again.'}
          actionLabel="Retry"
          onAction={() => void plans.refetch()}
        />
      </Screen>
    );
  }

  const data = plans.data;
  const currentCode = data.current.plan.code;

  const handleChange = (planCode: string, planName: string) => {
    if (planCode === currentCode) return;
    Alert.alert('Change plan?', `Switch to ${planName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Change',
        onPress: () => {
          change.mutate(planCode, {
            onSuccess: () => setNotice({ tone: 'success', message: `Plan changed to ${planName}.` }),
            onError: (error) =>
              setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Could not change plan.' }),
          });
        },
      },
    ]);
  };

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <PJText variant="h1">Subscription & Plans</PJText>
        <PJText variant="body" tone="secondary">
          Manage your plan and track usage against your limits.
        </PJText>
      </View>

      {notice ? <PJNotice tone={notice.tone} message={notice.message} onDismiss={() => setNotice(null)} /> : null}
      {change.isError ? <PJNotice tone="error" message={change.error.message} /> : null}

      <PJCard padded elevated style={styles.section}>
        <PJText variant="h3">Current plan</PJText>
        <PJText variant="bodyLarge" weight="bold">
          {data.current.plan.name}
        </PJText>
        <PJText variant="caption" tone="secondary">
          {data.current.status} · {data.current.expires_at ? `Expires ${data.current.expires_at.slice(0, 10)}` : 'No expiry'}
        </PJText>
        <View style={styles.usageList}>
          <UsageBar label="Profiles" meter={data.usage.profiles} />
          <UsageBar label="Active profiles" meter={data.usage.active_profiles} />
          <UsageBar label="Monthly views" meter={data.usage.monthly_profile_views} />
          <UsageBar label="Contact requests" meter={data.usage.monthly_contact_requests} />
        </View>
      </PJCard>

      <View style={styles.planList}>
        {data.plans.map((plan) => {
          const isCurrent = plan.code === currentCode;
          return (
            <PJCard key={plan.code} padded elevated={isCurrent} style={[styles.planCard, isCurrent ? [styles.planCardCurrent, { borderColor: theme.colors.primary }] : null]}>
              <View style={styles.planHeader}>
                <PJText variant="h3">{plan.name}</PJText>
                {isCurrent ? (
                  <View style={[styles.currentBadge, { backgroundColor: theme.colors.primary }]}>
                    <PJText variant="caption" weight="bold" tone="inverse">
                      Current
                    </PJText>
                  </View>
                ) : null}
              </View>
              <PJText variant="body" tone="secondary">
                {plan.description}
              </PJText>
              <PJText variant="h2" style={styles.price}>
                {plan.price_inr === 0 ? 'Free' : formatINR(plan.price_inr)}
              </PJText>
              <PJText variant="caption" tone="secondary">
                {plan.billing_period}
              </PJText>
              <View style={styles.features}>
                {plan.features.map((feature, index) => (
                  <PJText key={index} variant="caption" tone="secondary">
                    • {feature}
                  </PJText>
                ))}
              </View>
              <PJButton
                label={isCurrent ? 'Current plan' : 'Switch to this plan'}
                variant={isCurrent ? 'secondary' : 'primary'}
                fullWidth
                disabled={isCurrent || change.isPending}
                loading={change.isPending}
                onPress={() => handleChange(plan.code, plan.name)}
              />
            </PJCard>
          );
        })}
      </View>

      <PJText variant="caption" tone="secondary" style={styles.note}>
        Paid upgrades require a configured payment provider. If an upgrade is unavailable, the backend will explain why.
      </PJText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  section: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  usageList: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  planList: {
    gap: spacing.md,
  },
  planCard: {
    gap: spacing.sm,
  },
  planCardCurrent: {
    borderWidth: 2,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  currentBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
  },
  price: {
    marginTop: spacing.xs,
  },
  features: {
    gap: spacing.xxs,
  },
  note: {
    marginTop: spacing.md,
  },
});
