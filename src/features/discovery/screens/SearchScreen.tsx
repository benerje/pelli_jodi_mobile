import { router } from 'expo-router';
import { SlidersHorizontal, TriangleAlert, UsersRound } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { PJBottomSheet } from '@/components/ui/PJBottomSheet';
import { PJButton } from '@/components/ui/PJButton';
import { PJEmptyState } from '@/components/ui/PJEmptyState';
import { PJFilterChip } from '@/components/ui/PJFilterChip';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJProfileCard } from '@/components/ui/PJProfileCard';
import { PJText } from '@/components/ui/PJText';
import { PJTextInput } from '@/components/ui/PJTextInput';
import { useAcceptInterest, useProfileSearch, useSendInterest, useToggleShortlist } from '@/services/queries';
import { layout, spacing } from '@/theme';
import { DEFAULT_FILTERS, type SearchFilters } from '@/types/filters';
import type { MatchProfile } from '@/types/profile';

const RELIGIONS = ['Hindu', 'Muslim'] as const;
const LOCATIONS = ['Hyderabad', 'Bengaluru', 'Chennai', 'Kochi', 'Pune', 'Vijayawada', 'Visakhapatnam'] as const;
const MARITAL_STATUSES = ['Never married'] as const;
const MINIMUM_AGE = 18;
const MAXIMUM_AGE = 70;

function copyFilters(filters: SearchFilters): SearchFilters {
  return {
    ...filters,
    locations: [...filters.locations],
    religions: [...filters.religions],
    educations: [...filters.educations],
    maritalStatuses: [...filters.maritalStatuses],
  };
}

function toggleSelection(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export function SearchScreen() {
  const [filters, setFilters] = useState<SearchFilters>(() => copyFilters(DEFAULT_FILTERS));
  const [draftFilters, setDraftFilters] = useState<SearchFilters>(() => copyFilters(DEFAULT_FILTERS));
  const [filtersVisible, setFiltersVisible] = useState(false);
  const searchResults = useProfileSearch(filters);
  const sendInterest = useSendInterest();
  const acceptInterest = useAcceptInterest();
  const toggleShortlist = useToggleShortlist();
  const profiles = searchResults.data ?? [];
  const hasActionError = sendInterest.isError || acceptInterest.isError || toggleShortlist.isError;
  const ageFilterActive = filters.minAge !== DEFAULT_FILTERS.minAge || filters.maxAge !== DEFAULT_FILTERS.maxAge;
  const activeFilterCount =
    Number(ageFilterActive) + filters.religions.length + filters.locations.length + filters.maritalStatuses.length;

  const handleRetry = () => {
    void searchResults.refetch();
  };

  const openAdvancedFilters = () => {
    setDraftFilters(copyFilters(filters));
    setFiltersVisible(true);
  };

  const applyFilters = () => {
    setFilters(copyFilters(draftFilters));
    setFiltersVisible(false);
  };

  const resetAllFilters = () => {
    setFilters(copyFilters(DEFAULT_FILTERS));
    setDraftFilters(copyFilters(DEFAULT_FILTERS));
    setFiltersVisible(false);
  };

  const updateMinimumAge = (change: number) => {
    setDraftFilters((current) => ({
      ...current,
      minAge: Math.min(current.maxAge, Math.max(MINIMUM_AGE, current.minAge + change)),
    }));
  };

  const updateMaximumAge = (change: number) => {
    setDraftFilters((current) => ({
      ...current,
      maxAge: Math.max(current.minAge, Math.min(MAXIMUM_AGE, current.maxAge + change)),
    }));
  };

  const handleInterest = (profile: MatchProfile) => {
    if (
      profile.interestStatus === 'sent' ||
      profile.interestStatus === 'connected' ||
      sendInterest.isPending ||
      acceptInterest.isPending
    ) {
      return;
    }

    if (profile.interestStatus === 'received') {
      acceptInterest.mutate(profile.id);
    } else {
      sendInterest.mutate(profile.id);
    }
  };

  const handleShortlist = (profile: MatchProfile) => {
    if (!toggleShortlist.isPending) {
      toggleShortlist.mutate(profile.id);
    }
  };

  const emptyState = searchResults.isPending ? (
    <PJLoadingIndicator message="Searching sample profiles" fill={false} />
  ) : searchResults.isError ? (
    <PJEmptyState
      icon={TriangleAlert}
      tone="error"
      title="Search couldn’t finish"
      description="Check your connection and try your search again."
      actionLabel="Try again"
      onAction={handleRetry}
    />
  ) : (
    <PJEmptyState
      icon={UsersRound}
      title="No profiles found"
      description="Try another name or broaden your advanced filters."
      actionLabel="Reset filters"
      onAction={resetAllFilters}
    />
  );

  return (
    <Screen flush edges={['left', 'right', 'bottom']}>
      <FlatList
        data={profiles}
        keyExtractor={(profile) => profile.id}
        renderItem={({ item: profile }) => (
          <PJProfileCard
            profile={profile}
            compact
            onPress={() => router.push({ pathname: '/profile/[id]', params: { id: profile.id } })}
            onInterestPress={() => handleInterest(profile)}
            onShortlistPress={() => handleShortlist(profile)}
          />
        )}
        ItemSeparatorComponent={ListSeparator}
        ListHeaderComponent={
          <View style={styles.header}>
            <PJText variant="body" tone="secondary">
              Search fictional sample profiles by name, city, education or profession.
            </PJText>
            <PJTextInput
              label="Search profiles"
              placeholder="Try Hyderabad or engineer"
              value={filters.query}
              onChangeText={(query) => setFilters((current) => ({ ...current, query }))}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
            <PJButton
              label={activeFilterCount > 0 ? `Advanced filters (${activeFilterCount})` : 'Advanced filters'}
              variant="outline"
              icon={SlidersHorizontal}
              fullWidth
              onPress={openAdvancedFilters}
            />
            {hasActionError ? (
              <PJText variant="caption" tone="error">
                We couldn’t update that profile. Please try the action again.
              </PJText>
            ) : null}
            {!searchResults.isPending && !searchResults.isError ? (
              <PJText variant="label" tone="secondary">
                {profiles.length} {profiles.length === 1 ? 'profile' : 'profiles'} found
              </PJText>
            ) : null}
          </View>
        }
        ListEmptyComponent={emptyState}
        contentContainerStyle={[styles.content, profiles.length === 0 ? styles.emptyContent : null]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      />

      <PJBottomSheet visible={filtersVisible} onClose={() => setFiltersVisible(false)} title="Advanced filters">
        <View style={styles.filterSection}>
          <PJText variant="h4">Age range</PJText>
          <AgeStepper label="Minimum age" value={draftFilters.minAge} onChange={updateMinimumAge} />
          <AgeStepper label="Maximum age" value={draftFilters.maxAge} onChange={updateMaximumAge} />
        </View>

        <View style={styles.filterSection}>
          <PJText variant="h4">Religion</PJText>
          <View style={styles.chipGroup}>
            {RELIGIONS.map((religion) => (
              <PJFilterChip
                key={religion}
                label={religion}
                selected={draftFilters.religions.includes(religion)}
                onPress={() =>
                  setDraftFilters((current) => ({
                    ...current,
                    religions: toggleSelection(current.religions, religion),
                  }))
                }
              />
            ))}
          </View>
        </View>

        <View style={styles.filterSection}>
          <PJText variant="h4">Location</PJText>
          <View style={styles.chipGroup}>
            {LOCATIONS.map((location) => (
              <PJFilterChip
                key={location}
                label={location}
                selected={draftFilters.locations.includes(location)}
                onPress={() =>
                  setDraftFilters((current) => ({
                    ...current,
                    locations: toggleSelection(current.locations, location),
                  }))
                }
              />
            ))}
          </View>
        </View>

        <View style={styles.filterSection}>
          <PJText variant="h4">Marital status</PJText>
          <View style={styles.chipGroup}>
            {MARITAL_STATUSES.map((status) => (
              <PJFilterChip
                key={status}
                label={status}
                selected={draftFilters.maritalStatuses.includes(status)}
                onPress={() =>
                  setDraftFilters((current) => ({
                    ...current,
                    maritalStatuses: toggleSelection(current.maritalStatuses, status),
                  }))
                }
              />
            ))}
          </View>
        </View>

        <View style={styles.sheetActions}>
          <PJButton
            label="Reset"
            variant="ghost"
            onPress={() => setDraftFilters(copyFilters(DEFAULT_FILTERS))}
            style={styles.flex}
          />
          <PJButton label="Apply" onPress={applyFilters} style={styles.flex} />
        </View>
      </PJBottomSheet>
    </Screen>
  );
}

function AgeStepper({ label, value, onChange }: { label: string; value: number; onChange: (change: number) => void }) {
  return (
    <View style={styles.ageRow}>
      <PJText variant="bodyLarge" style={styles.flex}>
        {label}
      </PJText>
      <View style={styles.stepper}>
        <PJButton
          label="−"
          variant="ghost"
          accessibilityLabel={`Decrease ${label.toLowerCase()}`}
          onPress={() => onChange(-1)}
          style={styles.stepButton}
        />
        <PJText variant="h4" align="center" accessibilityLabel={`${label}: ${value} years`} style={styles.ageValue}>
          {value}
        </PJText>
        <PJButton
          label="+"
          variant="ghost"
          accessibilityLabel={`Increase ${label.toLowerCase()}`}
          onPress={() => onChange(1)}
          style={styles.stepButton}
        />
      </View>
    </View>
  );
}

function ListSeparator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: layout.screenPadding,
  },
  emptyContent: {
    flexGrow: 1,
  },
  header: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  separator: {
    height: spacing.sm,
  },
  filterSection: {
    gap: spacing.sm,
  },
  ageRow: {
    minHeight: layout.primaryButtonHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepButton: {
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.xs,
  },
  ageValue: {
    minWidth: 36,
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  sheetActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  flex: {
    flex: 1,
  },
});
