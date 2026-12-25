import { Image } from 'expo-image';
import { Building2, Search, Store } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useEffect, useState } from 'react';
import { TextInput } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJText } from '@/components/ui/PJText';
import { PJNotice } from '@/components/ui/PJNotice';
import { BusinessLogo, VerificationBadge } from '@/features/partner/components/BusinessIdentity';
import { useBusinesses } from '@/features/businesses/api';
import { radius, spacing, useTheme } from '@/theme';
import { router } from 'expo-router';

export function BusinessDirectoryScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(handle);
  }, [query]);

  const businesses = useBusinesses({ limit: 50, query: debounced || undefined });

  return (
    <Screen scroll>
      <View style={styles.header}>
        <PJText variant="h1">Partner businesses</PJText>
        <PJText variant="body" tone="secondary">
          Discover verified matchmakers, marriage bureaus and agencies, and browse only their active profiles.
        </PJText>
      </View>

      <View style={styles.searchRow}>
        <View style={[styles.searchInputWrap, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
          <Search size={18} color={theme.colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search businesses"
            placeholderTextColor={theme.colors.textSecondary}
            style={[styles.searchInput, { color: theme.colors.textPrimary }]}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      {businesses.isPending ? (
        <PJLoadingIndicator message="Loading businesses…" />
      ) : businesses.isError ? (
        <PJEmptyState
          icon={Building2}
          tone="error"
          title="We couldn’t load businesses"
          description={businesses.error.message}
          actionLabel="Try again"
          onAction={() => void businesses.refetch()}
        />
      ) : (businesses.data ?? []).length === 0 ? (
        <PJEmptyState
          icon={Store}
          title="No businesses listed yet"
          description="Marriage bureaus and matchmakers will appear here once they publish profiles."
        />
      ) : (
        <View style={styles.list}>
          {(businesses.data ?? []).map((business) => (
            <PJCard key={business.id} padded={false} style={styles.card} elevated>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${business.business_name}`}
                onPress={() => router.push({ pathname: '/businesses/[businessId]', params: { businessId: business.id } })}
                style={({ pressed }) => [styles.cardRow, pressed ? { opacity: 0.9 } : null]}>
                <BusinessLogo uri={business.logo_url} name={business.business_name} size={56} shape="rounded" />
                <View style={styles.cardBody}>
                  <View style={styles.nameRow}>
                    <PJText variant="h3" numberOfLines={1} style={styles.flex}>
                      {business.business_name}
                    </PJText>
                    <VerificationBadge verified={business.verified} showLabel />
                  </View>
                  <PJText variant="caption" tone="secondary" numberOfLines={1}>
                    {business.business_type_label} · {business.business_location || 'Location on request'}
                  </PJText>
                  {business.business_description ? (
                    <PJText variant="body" tone="secondary" numberOfLines={2} style={styles.description}>
                      {business.business_description}
                    </PJText>
                  ) : null}
                  <PJText variant="caption" weight="semibold" tone="primary">
                    {business.total_active_profiles} active profile{business.total_active_profiles === 1 ? '' : 's'}
                  </PJText>
                </View>
              </Pressable>
            </PJCard>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  searchRow: {
    marginBottom: spacing.md,
  },
  searchInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    overflow: 'hidden',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.md,
  },
  cardBody: {
    flex: 1,
    gap: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  description: {
    marginTop: 2,
  },
  flex: {
    flex: 1,
  },
});
