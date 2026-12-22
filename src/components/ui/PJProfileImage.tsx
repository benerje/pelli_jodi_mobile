import { Image, type ImageContentFit } from 'expo-image';
import { LockKeyhole, UserRound } from 'lucide-react-native';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { layout, radius, useTheme } from '@/theme';

export type PJProfileImageProps = {
  uri?: string | null;
  /** Locked private photographs are blurred until access is approved. */
  locked?: boolean;
  height?: number;
  width?: ViewStyle['width'];
  borderRadius?: number;
  contentFit?: ImageContentFit;
  accessibilityLabel?: string;
};

export function PJProfileImage({
  uri,
  locked = false,
  height = 360,
  width = '100%',
  borderRadius = 0,
  contentFit = 'cover',
  accessibilityLabel = 'Profile photograph',
}: PJProfileImageProps) {
  const theme = useTheme();
  const { colors } = theme;

  return (
    <View
      style={[styles.container, { height, width, borderRadius, backgroundColor: colors.surfaceElevated }]}
      accessibilityLabel={locked ? 'Private photograph, locked' : accessibilityLabel}>
      {uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit={contentFit}
          transition={200}
          blurRadius={locked ? 24 : 0}
          recyclingKey={uri}
        />
      ) : (
        <View style={styles.placeholder}>
          <UserRound size={56} color={colors.secondary} strokeWidth={1.25} />
        </View>
      )}
      {locked ? (
        <View style={styles.lockOverlay}>
          <View style={[styles.lockBadge, { backgroundColor: colors.surface }]}>
            <LockKeyhole size={layout.iconMd} color={colors.primary} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'center',
  },
  placeholder: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  lockBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
