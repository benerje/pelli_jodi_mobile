import { router } from 'expo-router';
import { HeartHandshake, MoonStar, ShieldCheck, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJButton } from '@/components/ui/PJButton';
import { PJText } from '@/components/ui/PJText';
import { spacing, useTheme } from '@/theme';

import { WelcomeHero } from '../components/WelcomeHero';

type Highlight = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const HIGHLIGHTS: readonly Highlight[] = [
  {
    icon: ShieldCheck,
    title: 'Privacy you control',
    description: 'Private photographs are shared only when you approve.',
  },
  {
    icon: HeartHandshake,
    title: 'Thoughtful matches',
    description: 'Recommendations shaped by your preferences and values.',
  },
  {
    icon: MoonStar,
    title: 'Horoscope guidance',
    description: 'Traditional compatibility, presented with transparent conventions.',
  },
];

export function WelcomeScreen() {
  const theme = useTheme();

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <WelcomeHero />
      </View>

      <View style={styles.copy}>
        <PJText variant="display" align="center">
          Begin a meaningful union
        </PJText>
        <PJText variant="bodyLarge" tone="secondary" align="center">
          Trusted profiles, thoughtful matches and compatibility guidance, handled with care for you and your family.
        </PJText>
      </View>

      <View style={styles.actions}>
        <PJButton label="Create your profile" fullWidth onPress={() => router.push('/register')} />
        <PJButton label="I already have an account" variant="outline" fullWidth onPress={() => router.push('/login')} />
      </View>

      <View style={styles.partnerRow}>
        <PJText variant="caption" tone="secondary" align="center">
          Are you a marriage bureau or matchmaker?{' '}
          <PJText variant="caption" weight="semibold" tone="primary" onPress={() => router.push('/partner/login')}>
            Partner sign in
          </PJText>
          {' · '}
          <PJText variant="caption" weight="semibold" tone="primary" onPress={() => router.push('/partner/register')}>
            List your business
          </PJText>
        </PJText>
      </View>

      <View style={styles.highlights}>
        {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
          <View key={title} style={styles.highlight}>
            <View
              style={[
                styles.highlightIcon,
                { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border },
              ]}>
              <Icon size={20} color={theme.colors.primary} strokeWidth={1.75} />
            </View>
            <View style={styles.highlightText}>
              <PJText variant="bodyLarge" weight="semibold">
                {title}
              </PJText>
              <PJText variant="body" tone="secondary">
                {description}
              </PJText>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  copy: {
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  highlights: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  highlight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  highlightIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  highlightText: {
    flex: 1,
    gap: 2,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  partnerRow: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xs,
  },
});
