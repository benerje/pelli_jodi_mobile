import { CircleCheck, Info, ReceiptText } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJCard } from '@/components/ui/PJCard';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJSkeleton } from '@/components/ui/PJSkeleton';
import { PlanCardsSkeleton } from '@/components/ui/skeletons';
import { PJPremiumCard } from '@/components/ui/PJPremiumCard';
import { PJSectionHeader } from '@/components/ui/PJSectionHeader';
import { PJText } from '@/components/ui/PJText';
import { useMySubscription, usePaymentHistory, useSubscriptionPlans } from '@/services/queries';
import { layout, spacing, useTheme } from '@/theme';

function formatPrice(priceInr: number): string {
  return `₹${priceInr.toLocaleString('en-IN')}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function SubscriptionScreen() {
  const theme = useTheme();
  const plans = useSubscriptionPlans();
  const subscription = useMySubscription();
  const payments = usePaymentHistory();
  const [checkoutNote, setCheckoutNote] = useState<string | null>(null);

  const showCheckoutNote = (planName: string) => {
    setCheckoutNote(
      `${planName}: checkout is not available in this app build, so no purchase or plan change has been made.`
    );
  };

  if (plans.isPending) {
    return (
      <Screen scroll contentStyle={styles.content}>
        <PJSkeleton width="45%" height={28} />
        <PlanCardsSkeleton count={2} />
      </Screen>
    );
  }

  if (plans.isError || !plans.data) {
    return (
      <Screen>
        <PJEmptyState
          icon={ReceiptText}
          tone="error"
          title="We couldn't load membership plans"
          description={plans.error?.message ?? 'Please try again.'}
          actionLabel="Retry"
          onAction={() => void plans.refetch()}
        />
      </Screen>
    );
  }

  const maxPrice = Math.max(...plans.data.map((plan) => plan.price_paise), 0);
  const current = subscription.data;

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.header}>
        <PJText variant="h2">Membership</PJText>
        <PJText variant="body" tone="secondary">
          Compare plans and choose the experience that suits your search.
        </PJText>
      </View>

      <PJCard style={styles.currentPlanCard}>
        <View style={[styles.currentPlanIcon, { backgroundColor: theme.colors.surfaceElevated }]}>
          <CircleCheck size={layout.iconLg} color={theme.colors.success} />
        </View>
        <View style={styles.flex}>
          <PJText variant="caption" tone="secondary">
            Current plan
          </PJText>
          <PJText variant="h3">{current ? current.plan.name : 'Free'}</PJText>
          <PJText variant="body" tone="secondary">
            {current ? `Active until ${formatDate(current.expires_at)}.` : 'No paid membership is active.'}
          </PJText>
        </View>
      </PJCard>

      {plans.data.map((plan) => (
        <PJPremiumCard
          key={plan.code}
          title={plan.name}
          price={formatPrice(plan.price_inr)}
          period={plan.price_paise === 0 ? 'Always' : `${plan.duration_days} days`}
          benefits={plan.features}
          ctaLabel={plan.price_paise === 0 ? 'Continue with Free' : `Choose ${plan.name}`}
          highlighted={plan.price_paise > 0 && plan.price_paise === maxPrice}
          badge={plan.price_paise > 0 && plan.price_paise === maxPrice ? 'Most popular' : undefined}
          onCtaPress={() => showCheckoutNote(plan.name)}
        />
      ))}

      {checkoutNote ? (
        <PJCard style={[styles.noteCard, { borderColor: theme.colors.accent }]}>
          <Info size={layout.iconMd} color={theme.colors.primary} />
          <PJText variant="body" style={styles.flex} accessibilityLiveRegion="polite">
            {checkoutNote}
          </PJText>
        </PJCard>
      ) : null}

      <View style={styles.historySection}>
        <PJSectionHeader title="Subscription history" subtitle="Your previous memberships and receipts" />
        <PJCard padded={false}>
          {payments.data && payments.data.length > 0 ? (
            payments.data.map((payment, index) => (
              <View
                key={payment.id}
                style={[
                  styles.paymentRow,
                  index < payments.data!.length - 1
                    ? { borderBottomColor: theme.colors.border, borderBottomWidth: StyleSheet.hairlineWidth }
                    : null,
                ]}>
                <ReceiptText size={layout.iconMd} color={theme.colors.secondary} />
                <View style={styles.flex}>
                  <PJText variant="bodyLarge" weight="semibold">
                    {formatPrice(payment.amount_paise / 100)}
                  </PJText>
                  <PJText variant="caption" tone="secondary">
                    {formatDate(payment.created_at)} · {payment.provider}
                  </PJText>
                </View>
                <PJText variant="caption" tone={payment.status === 'success' ? 'success' : 'secondary'}>
                  {payment.status}
                </PJText>
              </View>
            ))
          ) : (
            <PJEmptyState
              icon={ReceiptText}
              title="No subscription history"
              description="Your payments and memberships will appear here."
            />
          )}
        </PJCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  header: {
    gap: spacing.xxs,
  },
  currentPlanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  currentPlanIcon: {
    width: spacing.huge,
    height: spacing.huge,
    borderRadius: spacing.huge / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  historySection: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  paymentRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
