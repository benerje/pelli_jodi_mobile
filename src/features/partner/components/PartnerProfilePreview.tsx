import { Image } from 'expo-image';
import { ScrollView, StyleSheet, View } from 'react-native';

import { PJText } from '@/components/ui/PJText';
import { BusinessLogo, CoBrand } from '@/features/partner/components/BusinessIdentity';
import { formatHeight } from '@/features/partner/utils/format';
import type { PartnerProfileDetail } from '@/services/api/partner';
import { layout, radius, spacing, useTheme } from '@/theme';

export function PartnerProfilePreview({ profile }: { profile: PartnerProfileDetail }) {
  const theme = useTheme();
  const photos = [...(profile.photos ?? [])].sort((a, b) => Number(b.is_primary) - Number(a.is_primary));

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <BusinessLogo uri={photos[0]?.thumbnail_url || photos[0]?.url || profile.logo_url} name={profile.full_name} size={72} shape="rounded" />
        <View style={styles.headerBody}>
          <PJText variant="h3">{profile.full_name || 'Unnamed profile'}</PJText>
          <PJText variant="caption" tone="secondary">
            {profile.age ? `${profile.age} yrs` : ''} · {formatHeight(profile.height_cm)} · {profile.gender || '—'}
          </PJText>
          <PJText variant="caption" tone="secondary">
            {profile.marital_status ? profile.marital_status.replace(/_/g, ' ') : '—'} · {profile.mother_tongue || '—'}
          </PJText>
          <CoBrand name={profile.business_name} logoUrl={profile.logo_url} size={16} />
        </View>
      </View>

      {photos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoRow}>
          {photos.map((photo) => (
            <Image key={photo.id} source={{ uri: photo.thumbnail_url || photo.url }} style={styles.photo} contentFit="cover" contentPosition="top" transition={150} />
          ))}
        </ScrollView>
      ) : null}

      {profile.about ? (
        <View style={styles.block}>
          <PJText variant="label">About</PJText>
          <PJText variant="body" tone="secondary">
            {profile.about}
          </PJText>
        </View>
      ) : null}

      <View style={styles.block}>
        <PJText variant="label">Basic details</PJText>
        <Detail label="Profile for" value={profile.profile_for} />
        <Detail label="Location" value={[profile.location?.city, profile.location?.state, profile.location?.country].filter(Boolean).join(', ')} />
        <Detail label="Religion" value={profile.religion?.religion} />
        <Detail label="Community" value={profile.religion?.community} />
        <Detail label="Sub-caste" value={profile.religion?.sub_community} />
        <Detail label="Raasi" value={profile.religion?.raasi} />
        <Detail label="Nakshatram" value={profile.religion?.star} />
        <Detail label="Education" value={profile.education?.highest_education} />
        <Detail label="Field" value={profile.education?.field_of_study} />
        <Detail label="Occupation" value={profile.occupation?.occupation} />
        <Detail label="Employer" value={profile.occupation?.employer} />
        <Detail label="Income" value={profile.show_income ? `${profile.occupation?.annual_income_min ?? ''} - ${profile.occupation?.annual_income_max ?? ''}` : 'Hidden'} />
      </View>

      <View style={styles.block}>
        <PJText variant="label">Family</PJText>
        <Detail label="Family type" value={profile.family?.family_type} />
        <Detail label="Family status" value={profile.family?.family_status} />
        <Detail label="Father" value={profile.family?.father_occupation} />
        <Detail label="Mother" value={profile.family?.mother_occupation} />
        <Detail label="Brothers / Sisters" value={`${profile.family?.brothers ?? 0} / ${profile.family?.sisters ?? 0}`} />
        <Detail label="Family location" value={profile.family_location} />
      </View>

      {profile.horoscope_notes ? (
        <View style={styles.block}>
          <PJText variant="label">Horoscope</PJText>
          <PJText variant="body" tone="secondary">
            {profile.horoscope_notes}
          </PJText>
        </View>
      ) : null}

      {profile.preferences ? (
        <View style={styles.block}>
          <PJText variant="label">Partner preferences</PJText>
          <Detail label="Age" value={`${profile.preferences.min_age} – ${profile.preferences.max_age}`} />
          <Detail
            label="Height"
            value={
              profile.preferences.min_height_cm || profile.preferences.max_height_cm
                ? `${profile.preferences.min_height_cm ? formatHeight(profile.preferences.min_height_cm) : 'Any'} – ${profile.preferences.max_height_cm ? formatHeight(profile.preferences.max_height_cm) : 'Any'}`
                : ''
            }
          />
          <Detail label="Religions" value={profile.preferences.religions.join(', ')} />
          <Detail label="Communities" value={profile.preferences.communities.join(', ')} />
          <Detail label="Mother tongues" value={profile.preferences.mother_tongues.join(', ')} />
          <Detail label="Educations" value={profile.preferences.educations.join(', ')} />
          <Detail label="Occupations" value={profile.preferences.occupations.join(', ')} />
          <Detail label="States" value={profile.preferences.states.join(', ')} />
          <Detail label="Cities" value={profile.preferences.cities.join(', ')} />
        </View>
      ) : null}

      {!profile.hide_contact ? (
        <View style={styles.block}>
          <PJText variant="label">Contact</PJText>
          <Detail label="Phone" value={profile.contact_number} />
          <Detail label="WhatsApp" value={profile.whatsapp_number} />
        </View>
      ) : (
        <PJText variant="caption" tone="secondary">
          Contact number is hidden from public discovery.
        </PJText>
      )}
    </ScrollView>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={styles.detailRow}>
      <PJText variant="caption" tone="secondary" style={styles.detailLabel}>
        {label}
      </PJText>
      <PJText variant="body" style={styles.detailValue}>
        {value}
      </PJText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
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
  photoRow: {
    gap: spacing.xs,
  },
  photo: {
    width: 110,
    height: 140,
    borderRadius: radius.md,
  },
  block: {
    gap: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  detailLabel: {
    width: 96,
  },
  detailValue: {
    flex: 1,
  },
});
