import { Image } from 'expo-image';
import { UserRound } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { radius, useTheme } from '@/theme';

import { PJVerifiedBadge } from './PJVerifiedBadge';

export type PJAvatarSize = 'sm' | 'md' | 'lg' | 'xl';

const SIZES: Record<PJAvatarSize, number> = { sm: 36, md: 48, lg: 64, xl: 104 };

export type PJAvatarProps = {
  uri?: string | null;
  name: string;
  size?: PJAvatarSize;
  verified?: boolean;
};

export function PJAvatar({ uri, name, size = 'md', verified = false }: PJAvatarProps) {
  const theme = useTheme();
  const dimension = SIZES[size];

  return (
    <View style={{ width: dimension, height: dimension }}>
      <View
        style={[
          styles.circle,
          {
            width: dimension,
            height: dimension,
            borderRadius: dimension / 2,
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: theme.colors.border,
          },
        ]}
        accessibilityLabel={`${name} profile photo`}>
        {uri ? (
          <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} recyclingKey={uri} />
        ) : (
          <UserRound size={dimension * 0.5} color={theme.colors.secondary} strokeWidth={1.5} />
        )}
      </View>
      {verified ? (
        <View style={[styles.badge, { backgroundColor: theme.colors.surface, borderRadius: radius.pill }]}>
          <PJVerifiedBadge verified size={size === 'sm' ? 14 : 18} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  badge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    padding: 1,
  },
});
