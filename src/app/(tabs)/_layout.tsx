import { Redirect, Tabs } from 'expo-router';
import { Heart, House, MessageCircle, Sparkles, UserRound, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View, type ColorValue } from 'react-native';

import { hasAppSession, useSessionStore } from '@/store/sessionStore';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const theme = useTheme();
  const status = useSessionStore((state) => state.status);

  // Route protection: the application shell requires an authenticated session.
  if (!hasAppSession(status)) {
    return <Redirect href="/welcome" />;
  }

  const tabIcon = (Icon: LucideIcon) =>
    function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
      return (
        <View
          style={[
            styles.iconPill,
            focused ? { backgroundColor: theme.colors.primarySoft } : null,
          ]}>
          <Icon color={typeof color === 'string' ? color : undefined} size={22} />
        </View>
      );
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarLabelStyle: {
          fontFamily: 'Manrope_600SemiBold',
          fontSize: 11,
        },
        sceneStyle: { backgroundColor: theme.colors.background },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon(House) }} />
      <Tabs.Screen name="matches" options={{ title: 'Matches', tabBarIcon: tabIcon(Sparkles) }} />
      <Tabs.Screen name="interests" options={{ title: 'Interests', tabBarIcon: tabIcon(Heart) }} />
      <Tabs.Screen name="chats" options={{ title: 'Chats', tabBarIcon: tabIcon(MessageCircle) }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon(UserRound) }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    minWidth: 44,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
