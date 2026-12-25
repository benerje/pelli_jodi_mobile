import { Image } from 'expo-image';
import { BadgeCheck, Building2, Lock, ShieldAlert } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { layout, radius, spacing, useTheme } from '@/theme';
import type { UsageMeter } from '@/services/api/partner';
import { PJText } from '@/components/ui/PJText';
import { humanize } from '@/features/partner/utils/format';

export type BusinessLogoProps = {
  uri?: string | null;
  name: string;
  size?: number;
  shape?: 'circle' | 'rounded';
};

/** Business logo with a neutral default avatar when the partner has not uploaded one. */
export function BusinessLogo({ uri, name, size = 48, shape = 'circle' }: BusinessLogoProps) {
  const theme = useTheme();
  const borderRadius = shape === 'circle' ? size / 2 : Math.max(10, size * 0.26);

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius }}
        contentFit="cover"
        transition={150}
        recyclingKey={uri}
        accessibilityLabel={`${name} logo`}
      />
    );
  }

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${name} logo placeholder`}
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: theme.colors.surfaceElevated,
          borderColor: theme.colors.border,
        },
      ]}>
      <Building2 size={size * 0.46} color={theme.colors.primary} strokeWidth={1.75} />
    </View>
  );
}

export function VerificationBadge({
  verified,
  showLabel = false,
  size = layout.iconSm + 2,
}: {
  verified: boolean;
  showLabel?: boolean;
  size?: number;
}) {
  const theme = useTheme();
  const color = verified ? theme.colors.accent : theme.colors.textSecondary;
  return (
    <View style={styles.verifyRow} accessibilityLabel={verified ? 'Verified business' : 'Unverified business'}>
      {verified ? (
        <BadgeCheck size={size} color={color} strokeWidth={2} />
      ) : (
        <ShieldAlert size={size} color={color} strokeWidth={2} />
      )}
      {showLabel ? (
        <PJText variant="caption" weight="semibold" style={{ color }}>
          {verified ? 'Verified' : 'Unverified'}
        </PJText>
      ) : null}
    </View>
  );
}

const STATUS_TONES: Record<string, { label: string; light: string; dark: string }> = {
  draft: { label: 'Draft', light: '#655B68', dark: '#C7BACB' },
  active: { label: 'Active', light: '#247A55', dark: '#72C99A' },
  unpublished: { label: 'Unpublished', light: '#B45309', dark: '#FBBF24' },
  suspended: { label: 'Suspended', light: '#B32646', dark: '#FF8CA5' },
  locked: { label: 'Locked', light: '#B45309', dark: '#FBBF24' },
};

export function StatusPill({ status, isLocked = false }: { status: string; isLocked?: boolean }) {
  const theme = useTheme();
  const toneKey = isLocked && status !== 'draft' ? 'locked' : status in STATUS_TONES ? status : 'draft';
  const tone =
    STATUS_TONES[toneKey] ?? { label: 'Draft', light: '#655B68', dark: '#C7BACB' };
  const color = theme.dark ? tone.dark : tone.light;
  const label = toneKey === 'locked' ? 'Locked' : tone.label;

  return (
    <View style={[styles.pill, { borderColor: `${color}55`, backgroundColor: `${color}1A` }]}>
      {toneKey === 'locked' ? <Lock size={11} color={color} strokeWidth={2.4} /> : null}
      <PJText variant="caption" weight="semibold" style={{ color }}>
        {label}
      </PJText>
    </View>
  );
}

/** “[Logo] Business Name — Powered by PelliJodi” attribution used on public profiles. */
export function CoBrand({
  name,
  logoUrl,
  onPress,
  size = 22,
}: {
  name: string;
  logoUrl?: string | null;
  onPress?: () => void;
  size?: number;
}) {
  const theme = useTheme();
  const content = (
    <View style={styles.coBrand}>
      <BusinessLogo uri={logoUrl} name={name} size={size} />
      <PJText variant="caption" weight="semibold" numberOfLines={1} style={styles.coBrandName}>
        {name}
      </PJText>
      <PJText variant="caption" tone="secondary" numberOfLines={1}>
        · Powered by PelliJodi
      </PJText>
    </View>
  );
  if (onPress) {
    return (
      <Pressable accessibilityRole="link" accessibilityLabel={`Open ${name} business page`} onPress={onPress} hitSlop={6}>
        {content}
      </Pressable>
    );
  }
  return content;
}

export function UsageBar({ label, meter }: { label: string; meter: UsageMeter }) {
  const theme = useTheme();
  const color = meter.reached ? theme.colors.error : theme.colors.primary;
  const percent = meter.unlimited ? 100 : Math.min(100, Math.max(0, meter.percent ?? 0));

  return (
    <View style={styles.usage}>
      <View style={styles.usageHeader}>
        <PJText variant="caption" weight="semibold">
          {label}
        </PJText>
        <PJText variant="caption" tone={meter.reached ? 'error' : 'secondary'}>
          {meter.unlimited ? `${meter.used} used · Unlimited` : `${meter.used} / ${meter.limit}`}
        </PJText>
      </View>
      <View style={[styles.track, { backgroundColor: theme.colors.surfaceElevated }]}>
        <View style={[styles.fill, { width: `${percent}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function businessTypeLabel(value: string): string {
  return humanize(value);
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
  },
  coBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs - 2,
    flexShrink: 1,
  },
  coBrandName: {
    flexShrink: 1,
  },
  usage: {
    gap: spacing.xs,
  },
  usageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
