import { Image, type ImageContentFit } from 'expo-image';
import { LockKeyhole, UserRound } from 'lucide-react-native';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

export type PJProfileImageProps = {
  uri?: string | null;
  /** Locked private photographs are hidden until access is approved. */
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
      {locked ? (
        <View style={styles.placeholder} pointerEvents="none">
          <LockKeyhole
            size={height <= 140 ? 24 : 40}
            color={colors.primary}
            strokeWidth={1.75}
          />
        </View>
      ) : uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit={contentFit}
          contentPosition="top"
          transition={200}
          recyclingKey={uri}
        />
      ) : (
        <View style={styles.placeholder}>
          <UserRound size={56} color={colors.secondary} strokeWidth={1.25} />
        </View>
      )}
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
});
