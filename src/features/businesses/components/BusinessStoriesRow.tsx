import { Image } from 'expo-image';
import { Building2, Store } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJSkeleton, PJSkeletonCircle } from '@/components/ui/PJSkeleton';
import { PJText } from '@/components/ui/PJText';
import { BusinessLogo, VerificationBadge } from '@/features/partner/components/BusinessIdentity';
import { useBusinesses } from '@/features/businesses/api';
import { layout, radius, spacing, useTheme } from '@/theme';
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
              <PJSkeletonCircle size={74} />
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
        <PJText variant="h4" style={styles.title}>
          Trusted businesses
        </PJText>
        <PJEmptyState
          icon={Store}
          title="No businesses yet"
          description="Marriage bureaus and matchmakers will appear here once they publish profiles."
          actionLabel="Explore"
          onAction={() => router.push('/businesses')}
        />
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
                <BusinessLogo uri={business.logo_url} name={business.business_name} size={56} />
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
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    marginBottom: 2,
  },
  scroll: {
    gap: spacing.md,
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
  },
  story: {
    width: 78,
    alignItems: 'center',
    gap: spacing.xs,
  },
  ring: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  ringInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  badgeWrap: {
    position: 'absolute',
    right: 6,
    top: 54,
    backgroundColor: 'transparent',
  },
  name: {
    width: '100%',
  },
});
