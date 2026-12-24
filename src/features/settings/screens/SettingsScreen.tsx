import { router } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Crown,
  LockKeyhole,
  LogOut,
  Monitor,
  Moon,
  Sun,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJFilterChip } from '@/components/ui/PJFilterChip';
import { PJSectionHeader } from '@/components/ui/PJSectionHeader';
import { PJText } from '@/components/ui/PJText';
import { useSessionStore } from '@/store/sessionStore';
import { useThemeStore } from '@/store/themeStore';
import { layout, radius, spacing, useTheme, type ThemeMode } from '@/theme';

type SettingsRoute = '/edit-profile' | '/photos' | '/subscription' | '/notifications';

type SettingsRowProps = {
  label: string;
  description: string;
  route: SettingsRoute;
  icon: LucideIcon;
  showDivider: boolean;
};

function SettingsRow({ label, description, route, icon: Icon, showDivider }: SettingsRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => router.push(route)}
      style={({ pressed }) => [
        styles.settingsRow,
        showDivider ? { borderBottomColor: theme.colors.border, borderBottomWidth: StyleSheet.hairlineWidth } : null,
        pressed ? { backgroundColor: theme.colors.surfaceElevated } : null,
      ]}>
      <View style={[styles.rowIcon, { backgroundColor: theme.colors.surfaceElevated }]}>
        <Icon size={layout.iconMd} color={theme.colors.primary} />
      </View>
      <View style={styles.flex}>
        <PJText variant="bodyLarge" weight="semibold">
          {label}
        </PJText>
        <PJText variant="caption" tone="secondary">
          {description}
        </PJText>
      </View>
      <ChevronRight size={layout.iconMd} color={theme.colors.textSecondary} />
    </Pressable>
  );
}

const APPEARANCE_OPTIONS: { label: string; value: ThemeMode; icon: LucideIcon }[] = [
  { label: 'Light', value: 'light', icon: Sun },
  { label: 'Dark', value: 'dark', icon: Moon },
  { label: 'System', value: 'system', icon: Monitor },
];

const SETTINGS_LINKS: Omit<SettingsRowProps, 'showDivider'>[] = [
  { label: 'Account', description: 'Edit your profile details', route: '/edit-profile', icon: UserRound },
  { label: 'Privacy', description: 'Manage private photographs', route: '/photos', icon: LockKeyhole },
  { label: 'Membership', description: 'View your plan and benefits', route: '/subscription', icon: Crown },
  { label: 'Notifications', description: 'Review interests and updates', route: '/notifications', icon: Bell },
];

export function SettingsScreen() {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const signOut = useSessionStore((state) => state.signOut);

  const handleSignOut = () => {
    // Leave immediately; revoking the session continues in the background.
    router.replace('/welcome');
    void signOut();
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.header}>
        <PJText variant="h2">Settings</PJText>
        <PJText variant="body" tone="secondary">
          Personalise the app and manage your account.
        </PJText>
      </View>

      <View style={styles.section}>
        <PJSectionHeader title="Appearance" subtitle="Choose how PelliJodi looks on this device" />
        <PJCard>
          <View style={styles.chipGroup}>
            {APPEARANCE_OPTIONS.map((option) => (
              <View key={option.value} style={styles.chipTarget}>
                <PJFilterChip
                  label={option.label}
                  icon={option.icon}
                  selected={mode === option.value}
                  onPress={() => setMode(option.value)}
                />
              </View>
            ))}
          </View>
        </PJCard>
      </View>

      <View style={styles.section}>
        <PJSectionHeader title="Preferences" />
        <PJCard padded={false} style={styles.linksCard}>
          {SETTINGS_LINKS.map((link, index) => (
            <SettingsRow key={link.route} {...link} showDivider={index < SETTINGS_LINKS.length - 1} />
          ))}
        </PJCard>
      </View>

      <View style={styles.signOutSection}>
        <PJButton label="Sign out" icon={LogOut} variant="outline" fullWidth onPress={handleSignOut} />
        <PJText variant="caption" tone="secondary" align="center">
          Signing out ends your session on this device.
        </PJText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  header: {
    gap: spacing.xxs,
  },
  section: {
    gap: spacing.sm,
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chipTarget: {
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
  },
  linksCard: {
    overflow: 'hidden',
  },
  settingsRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rowIcon: {
    width: spacing.huge,
    height: spacing.huge,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutSection: {
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
