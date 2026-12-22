import { Check, Crown } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { layout, radius, spacing, useTheme } from '@/theme';

import { PJButton } from './PJButton';
import { PJCard } from './PJCard';
import { PJText } from './PJText';

export type PJPremiumCardProps = {
  title: string;
  price: string;
  period: string;
  benefits: string[];
  ctaLabel: string;
  onCtaPress: () => void;
  highlighted?: boolean;
  badge?: string;
};

export function PJPremiumCard({ title, price, period, benefits, ctaLabel, onCtaPress, highlighted = false, badge }: PJPremiumCardProps) {
  const theme = useTheme();
  const { colors } = theme;

  return (
    <PJCard
      style={[
        styles.card,
        highlighted ? { borderColor: colors.accent, borderWidth: 1.5, backgroundColor: colors.surfaceElevated } : null,
      ]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Crown size={layout.iconMd} color={colors.accent} />
          <PJText variant="h3">{title}</PJText>
        </View>
        {badge ? (
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <PJText variant="caption" weight="bold" style={{ color: '#241D29' }}>
              {badge}
            </PJText>
          </View>
        ) : null}
      </View>

      <View style={styles.priceRow}>
        <PJText variant="h1">{price}</PJText>
        <PJText variant="body" tone="secondary">
          {period}
        </PJText>
      </View>

      <View style={styles.benefits}>
        {benefits.map((benefit) => (
          <View key={benefit} style={styles.benefitRow}>
            <Check size={layout.iconSm} color={colors.success} />
            <PJText variant="body" style={styles.flex}>
              {benefit}
            </PJText>
          </View>
        ))}
      </View>

      <PJButton label={ctaLabel} variant={highlighted ? 'primary' : 'outline'} fullWidth onPress={onCtaPress} />
    </PJCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    borderRadius: radius.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  benefits: {
    gap: spacing.xs,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  flex: {
    flex: 1,
  },
});
