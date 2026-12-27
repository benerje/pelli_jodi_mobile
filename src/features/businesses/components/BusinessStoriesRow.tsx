import { Store } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { PJSkeleton, PJSkeletonCircle } from '@/components/ui/PJSkeleton';
import { PJText } from '@/components/ui/PJText';
import { BusinessLogo, VerificationBadge } from '@/features/partner/components/BusinessIdentity';
import { useBusinesses } from '@/features/businesses/api';
import { radius, spacing, useTheme } from '@/theme';
import { router } from 'expo-router';

export function BusinessStoriesRow() {
  const theme = useTheme();
  const businesses = useBusinesses({ limit: 30 });

  if (businesses.isPending) {
    return (
      <View style={styles.container}>
        <PJText variant="h4" style={styles.title}>
          Trusted businesses
        </PJText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {Array.from({ length: 6 }).map((_, index) => (
            <View key={index} style={styles.story}>
              <PJSkeletonCircle size={60} />
              <PJSkeleton width={60} height={10} borderRadius={radius.pill} />
            </View>
          ))}
        </ScrollView>
      </View>
    );
  }

  if (businesses.isError || (businesses.data ?? []).length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.titleRow}>
          <PJText variant="h4">Trusted businesses</PJText>
          <Pressable accessibilityRole="button" onPress={() => router.push('/businesses')} hitSlop={8}>
            <PJText variant="label" tone="primary">
              Explore
            </PJText>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Explore trusted businesses"
          onPress={() => router.push('/businesses')}
          style={({ pressed }) => [
            styles.emptyRow,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            pressed ? { opacity: 0.85 } : null,
          ]}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Store size={18} color={theme.colors.primary} strokeWidth={1.75} />
          </View>
          <View style={styles.emptyText}>
            <PJText variant="label">No businesses yet</PJText>
            <PJText variant="caption" tone="secondary" numberOfLines={1}>
              Marriage bureaus and matchmakers will appear here soon
            </PJText>
          </View>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <PJText variant="h4">Trusted businesses</PJText>
        <Pressable accessibilityRole="button" onPress={() => router.push('/businesses')} hitSlop={8}>
          <PJText variant="label" tone="primary">
            See all
          </PJText>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        {(businesses.data ?? []).map((business) => (
          <Pressable
            key={business.id}
            accessibilityRole="button"
            accessibilityLabel={`Open ${business.business_name}`}
            onPress={() => router.push({ pathname: '/businesses/[businessId]', params: { businessId: business.id } })}
            style={({ pressed }) => [styles.story, pressed ? { opacity: 0.85 } : null]}>
            <View
              style={[
                styles.ring,
                {
                  borderColor: business.verified ? theme.colors.accent : theme.colors.border,
                },
              ]}>
              <View style={[styles.ringInner, { backgroundColor: theme.colors.surface }]}>
                <BusinessLogo uri={business.logo_url} name={business.business_name} size={48} />
              </View>
            </View>
            <View style={styles.badgeWrap}>
              <VerificationBadge verified={business.verified} size={14} />
            </View>
            <PJText variant="caption" numberOfLines={1} align="center" style={styles.name}>
              {business.business_name}
            </PJText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    marginBottom: 0,
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  emptyIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    flex: 1,
    gap: 2,
  },
  scroll: {
    gap: spacing.sm,
    paddingVertical: spacing.xxs,
    paddingRight: spacing.sm,
  },
  story: {
    width: 62,
    alignItems: 'center',
    gap: spacing.xxs,
  },
  ring: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  ringInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  badgeWrap: {
    position: 'absolute',
    right: 4,
    top: 42,
    backgroundColor: 'transparent',
  },
  name: {
    width: '100%',
  },
});
