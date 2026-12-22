import { CircleCheck, Info, ReceiptText } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJCard } from '@/components/ui/PJCard';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJPremiumCard } from '@/components/ui/PJPremiumCard';
import { PJSectionHeader } from '@/components/ui/PJSectionHeader';
import { PJText } from '@/components/ui/PJText';
import { layout, spacing, useTheme } from '@/theme';

const FREE_BENEFITS = [
  'Browse recommended matches',
  'View community and profile details',
  'Send a limited number of interests',
];

const PREMIUM_BENEFITS = [
  'Send unlimited interests',
  'Request access to private photos',
  'Chat with mutual connections',
  'Receive priority support',
];

export function SubscriptionScreen() {
  const theme = useTheme();
  const [checkoutNote, setCheckoutNote] = useState<string | null>(null);

  const showCheckoutNote = (planName: string) => {
    setCheckoutNote(
      `${planName}: payments are verified on the PelliJodi backend. Checkout is not available in this preview build, so no purchase or plan change has been made.`
    );
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.header}>
        <PJText variant="h2">Membership</PJText>
        <PJText variant="body" tone="secondary">
          Compare preview plans and choose the experience that suits your search.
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
          <PJText variant="h3">Free</PJText>
          <PJText variant="body" tone="secondary">
            Your preview membership has no expiry date.
          </PJText>
        </View>
      </PJCard>

      <PJPremiumCard
        title="Free"
        price="₹0"
        period="Always"
        benefits={FREE_BENEFITS}
        ctaLabel="Continue with Free"
        onCtaPress={() => showCheckoutNote('Free plan')}
      />

      <PJPremiumCard
        title="PelliJodi Premium"
        price="₹1,499"
        period="3 months"
        benefits={PREMIUM_BENEFITS}
        ctaLabel="Choose Premium"
        highlighted
        badge="Most popular"
        onCtaPress={() => showCheckoutNote('PelliJodi Premium')}
      />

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
          <PJEmptyState
            icon={ReceiptText}
            title="No subscription history"
            description="There are no past memberships in this preview. History will appear after backend checkout is connected."
          />
        </PJCard>
      </View>

      <PJText variant="caption" tone="secondary" align="center">
        Preview plans only. No payment is collected and no subscription is activated in this build.
      </PJText>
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
  flex: {
    flex: 1,
  },
});
