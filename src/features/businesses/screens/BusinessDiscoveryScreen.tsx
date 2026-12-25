import { Image } from 'expo-image';
import { ArrowRight, Building2, Mail, MapPin, Phone, Search, ShieldAlert } from 'lucide-react-native';
import { Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useEffect, useState } from 'react';

import { useLocalSearchParams, router } from 'expo-router';

import { Screen } from '@/components/layout/Screen';
import { PJButton } from '@/components/ui/PJButton';
import { PJCard } from '@/components/ui/PJCard';
import { PJChoiceField } from '@/components/ui/PJChoiceField';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { PJTextInput } from '@/components/ui/PJTextInput';
import { PJProfileImage } from '@/components/ui/PJProfileImage';
import { BusinessLogo, CoBrand, VerificationBadge } from '@/features/partner/components/BusinessIdentity';
import { useBusiness, useBusinessProfilesInfinite } from '@/features/businesses/api';
import { formatHeight } from '@/features/partner/utils/format';
import { layout, radius, spacing, useTheme } from '@/theme';

const GENDER_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];
const SORT_OPTIONS = [
  { value: 'recent', label: 'Recently added' },
  { value: 'age_asc', label: 'Age: low to high' },
  { value: 'age_desc', label: 'Age: high to low' },
  { value: 'income_desc', label: 'Income: high to low' },
];

export function BusinessDiscoveryScreen() {
  const theme = useTheme();
  const { businessId } = useLocalSearchParams<{ businessId: string }>();
  const id = businessId ?? '';
  const business = useBusiness(id);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [gender, setGender] = useState('');
  const [sort, setSort] = useState('recent');
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(handle);
  }, [query]);

  const filters = {
    query: debouncedQuery || undefined,
    gender: gender || undefined,
    sort: sort as 'recent' | 'age_asc' | 'age_desc' | 'income_desc',
    min_age: minAge ? Number(minAge) : undefined,
    max_age: maxAge ? Number(maxAge) : undefined,
  };

  const profiles = useBusinessProfilesInfinite(id, filters);

  const allProfiles = profiles.data?.pages.flatMap((page) => page.data) ?? [];
  const total = profiles.data?.pages[0]?.meta.total ?? 0;

  const openLink = (url: string) => {
    if (!url) return;
    Linking.openURL(url).catch(() => undefined);
  };

  const openPhone = (phone: string) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`).catch(() => undefined);
  };

  const openWhatsApp = (phone: string) => {
    if (!phone) return;
    const digits = phone.replace(/\D/g, '');
    Linking.openURL(`https://wa.me/${digits}`).catch(() => undefined);
  };

  if (business.isPending) {
    return (
      <Screen scroll>
        <PJLoadingIndicator message="Loading business…" />
      </Screen>
    );
  }

  if (business.isError || !business.data) {
    return (
      <Screen scroll>
        <PJEmptyState
          icon={Building2}
          tone="error"
          title="Business not found"
          description={business.error?.message ?? 'This business may have been removed.'}
          actionLabel="Back to businesses"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const b = business.data;

  return (
    <Screen scroll edges={['top', 'left', 'right']} contentStyle={styles.content}>
      <View style={styles.header}>
        <BusinessLogo uri={b.logo_url} name={b.business_name} size={72} shape="rounded" />
        <View style={styles.headerBody}>
          <View style={styles.nameRow}>
            <PJText variant="h2" numberOfLines={2} style={styles.flex}>
              {b.business_name}
            </PJText>
            <VerificationBadge verified={b.verified} showLabel />
          </View>
          <PJText variant="caption" tone="secondary">
            {b.business_type_label} · {b.business_location || 'Location on request'}
          </PJText>
          <CoBrand name={b.business_name} logoUrl={b.logo_url} size={18} />
        </View>
      </View>

      {b.business_description ? (
        <PJText variant="body" tone="secondary" style={styles.description}>
          {b.business_description}
        </PJText>
      ) : null}

      <View style={styles.contactRow}>
        {b.contact_phone ? (
          <PJButton label="Call" variant="outline" icon={Phone} onPress={() => openPhone(b.contact_phone)} />
        ) : null}
        {b.whatsapp_number ? (
          <PJButton label="WhatsApp" variant="outline" icon={ArrowRight} onPress={() => openWhatsApp(b.whatsapp_number)} />
        ) : null}
        {b.website ? (
          <PJButton label="Website" variant="outline" icon={ArrowRight} onPress={() => openLink(b.website)} />
        ) : null}
        {b.contact_email ? (
          <PJButton label="Email" variant="outline" icon={Mail} onPress={() => openLink(`mailto:${b.contact_email}`)} />
        ) : null}
      </View>

      {b.social_links?.length ? (
        <View style={styles.socialRow}>
          {b.social_links.map((link: { label: string; url: string }, index: number) => (
            <PJButton
              key={`${link.label}-${index}`}
              label={link.label || 'Link'}
              variant="ghost"
              onPress={() => openLink(link.url)}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.statsRow}>
        <PJCard padded style={styles.statCard}>
          <PJText variant="caption" tone="secondary">
            Active profiles
          </PJText>
          <PJText variant="h2">{b.total_active_profiles}</PJText>
        </PJCard>
        <PJCard padded style={styles.statCard}>
          <PJText variant="caption" tone="secondary">
            Verification
          </PJText>
          <PJText variant="h3" tone={b.verified ? 'success' : 'secondary'}>
            {b.verified ? 'Verified' : 'Unverified'}
          </PJText>
        </PJCard>
      </View>

      {!b.verified ? (
        <PJNotice
          tone="info"
          message="This business is not yet verified by PelliJodi. Verification status is shown for transparency."
        />
      ) : null}

      <View style={styles.searchRow}>
        <View style={[styles.searchInputWrap, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
          <Search size={18} color={theme.colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search this business’s profiles"
            placeholderTextColor={theme.colors.textSecondary}
            style={[styles.searchInput, { color: theme.colors.textPrimary }]}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        <PJButton
          label={showFilters ? 'Hide filters' : 'Filters'}
          variant="outline"
          onPress={() => setShowFilters((value) => !value)}
        />
      </View>

      {showFilters ? (
        <View style={styles.filters}>
          <PJChoiceField
            label="Gender"
            options={GENDER_OPTIONS}
            value={gender}
            onChange={(value) => setGender(String(value))}
          />
          <PJChoiceField
            label="Sort"
            options={SORT_OPTIONS}
            value={sort}
            onChange={(value) => setSort(String(value))}
          />
          <View style={styles.ageRow}>
            <View style={styles.ageField}>
              <PJTextInput label="Min age" value={minAge} onChangeText={setMinAge} keyboardType="number-pad" maxLength={2} />
            </View>
            <View style={styles.ageField}>
              <PJTextInput label="Max age" value={maxAge} onChangeText={setMaxAge} keyboardType="number-pad" maxLength={2} />
            </View>
          </View>
          <PJText variant="caption" tone="secondary">
            Age filters are applied on the next search update.
          </PJText>
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <PJText variant="h3">Active profiles</PJText>
        <PJText variant="caption" tone="secondary">
          {total} result{total === 1 ? '' : 's'}
        </PJText>
      </View>

      {profiles.isPending ? (
        <PJLoadingIndicator message="Loading profiles…" />
      ) : profiles.isError ? (
        <PJEmptyState
          icon={ShieldAlert}
          tone="error"
          title="We couldn’t load profiles"
          description={profiles.error.message}
          actionLabel="Try again"
          onAction={() => void profiles.refetch()}
        />
      ) : allProfiles.length === 0 ? (
        <PJEmptyState
          icon={Building2}
          title="No active profiles"
          description="This business has no active, public profiles at the moment."
        />
      ) : (
        <View style={styles.list}>
          {allProfiles.map((profile) => (
            <BusinessProfileCard
              key={profile.id}
              profile={profile}
              onPress={() => router.push({ pathname: '/profile/[id]', params: { id: profile.id } })}
            />
          ))}
          {profiles.hasNextPage ? (
            <PJButton
              label={profiles.isFetchingNextPage ? 'Loading…' : 'Load more'}
              variant="outline"
              fullWidth
              loading={profiles.isFetchingNextPage}
              onPress={() => void profiles.fetchNextPage()}
            />
          ) : null}
        </View>
      )}
    </Screen>
  );
}

function BusinessProfileCard({ profile, onPress }: { profile: any; onPress: () => void }) {
  const theme = useTheme();
  const photo = profile.primary_photo?.url ?? null;
  const contact = profile.contact_hidden ? null : profile.contact;

  return (
    <PJCard padded={false} style={styles.profileCard} elevated>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${profile.full_name}'s profile`}
        onPress={onPress}
        style={({ pressed }) => [styles.profileRow, pressed ? { opacity: 0.9 } : null]}>
        <PJProfileImage uri={photo} height={120} width={96} borderRadius={radius.md} />
        <View style={styles.profileBody}>
          <View style={styles.nameRow}>
            <PJText variant="bodyLarge" weight="semibold" numberOfLines={1} style={styles.flex}>
              {profile.full_name}
              {profile.age ? `, ${profile.age}` : ''}
            </PJText>
            {profile.verified ? <PJVerifiedBadge verified size={16} /> : null}
          </View>
          <PJText variant="caption" tone="secondary" numberOfLines={1}>
            {formatHeight(profile.height_cm)} · {profile.city}, {profile.state}
          </PJText>
          <PJText variant="caption" tone="secondary" numberOfLines={1}>
            {profile.highest_education}
          </PJText>
          <PJText variant="caption" tone="secondary" numberOfLines={1}>
            {profile.occupation}
          </PJText>
          {profile.religion ? (
            <PJText variant="caption" tone="secondary" numberOfLines={1}>
              {profile.religion} · {profile.community}
            </PJText>
          ) : null}
          <CoBrand name={profile.business.business_name} logoUrl={profile.business.logo_url} size={14} />
          {contact && (contact.contact_number || contact.whatsapp_number) ? (
            <View style={styles.contactActions}>
              {contact.contact_number ? (
                <PJButton
                  label="Call"
                  variant="ghost"
                  onPress={() => Linking.openURL(`tel:${contact.contact_number}`).catch(() => undefined)}
                />
              ) : null}
              {contact.whatsapp_number ? (
                <PJButton
                  label="WhatsApp"
                  variant="ghost"
                  onPress={() =>
                    Linking.openURL(`https://wa.me/${contact.whatsapp_number.replace(/\D/g, '')}`).catch(() => undefined)
                  }
                />
              ) : null}
            </View>
          ) : null}
        </View>
      </Pressable>
    </PJCard>
  );
}

import { PJVerifiedBadge } from '@/components/ui/PJVerifiedBadge';

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  headerBody: {
    flex: 1,
    gap: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  flex: {
    flex: 1,
  },
  description: {
    marginTop: spacing.xs,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  socialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  statCard: {
    flex: 1,
    gap: spacing.xxs,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  searchInputWrap: {
    flex: 1,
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
  filters: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  ageRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ageField: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  list: {
    gap: spacing.sm,
  },
  profileCard: {
    overflow: 'hidden',
  },
  profileRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.xs,
  },
  profileBody: {
    flex: 1,
    gap: 2,
  },
  contactActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
});
