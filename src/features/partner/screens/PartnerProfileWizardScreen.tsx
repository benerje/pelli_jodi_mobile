import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { Screen } from '@/components/layout/Screen';
import { PJBottomSheet } from '@/components/ui/PJBottomSheet';
import { PJButton } from '@/components/ui/PJButton';
import { PJChoiceField } from '@/components/ui/PJChoiceField';
import { PJLoadingIndicator } from '@/components/ui/PJLoadingIndicator';
import { PJNotice } from '@/components/ui/PJNotice';
import { PJText } from '@/components/ui/PJText';
import { PJTextInput } from '@/components/ui/PJTextInput';
import { BusinessLogo, StatusPill } from '@/features/partner/components/BusinessIdentity';
import { HeightField } from '@/features/partner/components/HeightField';
import { PartnerPhotoManager } from '@/features/partner/components/PartnerPhotoManager';
import { PartnerProfilePreview } from '@/features/partner/components/PartnerProfilePreview';
import {
  emptyProfileValues,
  FIELD_STEP,
  formFromDetail,
  missingForPublish,
  readinessChecks,
  splitList,
  toPartnerProfilePayload,
  validateProfile,
  type ProfileFormValues,
} from '@/features/partner/profileForm';
import {
  EMPLOYMENT_OPTIONS,
  FAMILY_STATUS_OPTIONS,
  FAMILY_TYPE_OPTIONS,
  GENDER_OPTIONS,
  MANGLIK_OPTIONS,
  MARITAL_OPTIONS,
  PROFILE_FOR_LABELS,
  VISIBILITY_OPTIONS,
} from '@/features/partner/profileForm';
import { usePartnerProfile } from '@/features/partner/api';
import { getPartnerProfile, createPartnerProfile, updatePartnerProfile, publishPartnerProfile } from '@/services/api/partner';
import { invalidatePartnerQueries } from '@/features/partner/api';
import { useQueryClient } from '@tanstack/react-query';
import { usePartnerStore } from '@/store/partnerStore';
import { calculateAge, timeAgo } from '@/features/partner/utils/format';
import { layout, radius, spacing, useTheme } from '@/theme';

const STEPS = ['Basic Info', 'Education & Career', 'Family Details', 'Community & Horoscope', 'Partner Preferences', 'Photos & Contact'];

function intOrNull(value?: string | null): number | null {
  const text = (value ?? '').trim();
  if (!text) return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
}

export function PartnerProfileWizardScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const partner = usePartnerStore((state) => state.partner);
  const { id: routeId } = useLocalSearchParams<{ id: string }>();
  const profileId = routeId ? String(routeId) : undefined;
  const isEdit = Boolean(profileId);

  const profileQuery = usePartnerProfile(profileId ?? '');
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [action, setAction] = useState<'save' | 'publish' | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [autosaveError, setAutosaveError] = useState<string | null>(null);
  const [unsaved, setUnsaved] = useState(false);
  const [pendingPhotos, setPendingPhotos] = useState<{ key: string; uri: string; isPrimary: boolean; isPrivate: boolean }[]>([]);

  const busyRef = useRef(false);
  const loadedIdRef = useRef<string | null>(null);
  const lastSavedRef = useRef('');
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autosavePromiseRef = useRef<Promise<void> | null>(null);

  const { control, handleSubmit, watch, getValues, setValue, reset } = useForm<ProfileFormValues>({
    defaultValues: emptyProfileValues(),
    mode: 'onChange',
  });

  const values = watch();

  // Reset for new profile
  useEffect(() => {
    if (isEdit) return;
    if (loadedIdRef.current === 'new') return;
    loadedIdRef.current = 'new';
    lastSavedRef.current = '';
    reset(emptyProfileValues());
    setStep(0);
    setErrors({});
    setUnsaved(false);
    setSavedAt(null);
    setSaveState('idle');
    setAutosaveError(null);
    setPendingPhotos([]);
  }, [isEdit, reset]);

  // Load edit profile
  useEffect(() => {
    const data = profileQuery.data;
    if (!isEdit || !data || !profileId) return;
    if (loadedIdRef.current === data.id) return;
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    const defaults = formFromDetail(data);
    loadedIdRef.current = data.id;
    lastSavedRef.current = JSON.stringify(toPartnerProfilePayload(defaults));
    setSavedAt(data.updated_at || null);
    setSaveState('saved');
    setUnsaved(false);
    setAutosaveError(null);
    setErrors({});
    setStep(0);
    reset(defaults);
  }, [profileQuery.data, isEdit, profileId, reset]);

  // Autosave subscription (edit only)
  useEffect(() => {
    if (!isEdit || !profileId) return;
    const subscription = watch((incoming) => {
      if (loadedIdRef.current !== profileId) return;
      const serialized = JSON.stringify(toPartnerProfilePayload(incoming as ProfileFormValues));
      const dirty = serialized !== lastSavedRef.current;
      setUnsaved(dirty);
      if (busyRef.current) return;
      if (!dirty) {
        if (autosaveTimerRef.current) {
          clearTimeout(autosaveTimerRef.current);
          autosaveTimerRef.current = null;
        }
        return;
      }
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = setTimeout(() => {
        void runAutosave();
      }, 1500);
    });
    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch, isEdit, profileId]);

  const runAutosave = async () => {
    if (!profileId || busyRef.current) return;
    if (autosavePromiseRef.current) return;
    const payload = toPartnerProfilePayload(getValues());
    const serialized = JSON.stringify(payload);
    if (serialized === lastSavedRef.current) {
      setUnsaved(false);
      return;
    }
    const task = (async () => {
      setSaveState('saving');
      try {
        const updated = await updatePartnerProfile(profileId, payload);
        queryClient.setQueryData(['partner', 'profile', profileId], updated);
        lastSavedRef.current = serialized;
        setSavedAt(updated.updated_at || new Date().toISOString());
        setAutosaveError(null);
        setSaveState('saved');
        const currentSerialized = JSON.stringify(toPartnerProfilePayload(getValues()));
        setUnsaved(currentSerialized !== lastSavedRef.current);
      } catch (err) {
        setSaveState('error');
        setAutosaveError(err instanceof Error ? err.message : 'Could not save changes.');
      }
    })();
    autosavePromiseRef.current = task;
    try {
      await task;
    } finally {
      autosavePromiseRef.current = null;
    }
  };

  const stopAutosave = async () => {
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    const pending = autosavePromiseRef.current;
    if (pending) {
      try {
        await pending;
      } catch {
        // surfaced via saveState
      }
    }
  };

  const goNext = () => {
    if (step >= STEPS.length - 1) return;
    const stepErrors = Object.fromEntries(
      Object.entries(validateProfile(getValues())).filter(([key]) => (FIELD_STEP[key] ?? 0) === step)
    );
    if (Object.keys(stepErrors).length) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((current) => Math.min(STEPS.length - 1, current + 1));
  };

  const goBack = () => {
    if (step === 0) return;
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
  };

  const jumpToStep = (target: number) => {
    if (target === step) return;
    if (target < step) {
      setErrors({});
      setStep(target);
      return;
    }
    const allErrors = validateProfile(getValues());
    for (let index = step; index < target; index += 1) {
      const stepErrors = Object.fromEntries(
        Object.entries(allErrors).filter(([key]) => (FIELD_STEP[key] ?? 0) === index)
      );
      if (Object.keys(stepErrors).length) {
        setErrors(stepErrors);
        if (index !== step) setStep(index);
        return;
      }
    }
    setErrors({});
    setStep(target);
  };

  const handleSaveDraft = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setAction('save');
    try {
      if (isEdit && profileId) {
        await stopAutosave();
        setSaveState('saving');
        const payload = toPartnerProfilePayload(getValues());
        const updated = await updatePartnerProfile(profileId, payload);
        queryClient.setQueryData(['partner', 'profile', profileId], updated);
        const defaults = formFromDetail(updated);
        lastSavedRef.current = JSON.stringify(toPartnerProfilePayload(defaults));
        reset(defaults);
        setSavedAt(updated.updated_at || new Date().toISOString());
        setSaveState('saved');
        setUnsaved(false);
        setErrors({});
        await invalidatePartnerQueries(queryClient, profileId);
        return;
      }

      const payload = toPartnerProfilePayload(getValues());
      const created = await createPartnerProfile(payload);
      queryClient.setQueryData(['partner', 'profile', created.id], created);
      await invalidatePartnerQueries(queryClient, created.id);
      router.replace({ pathname: '/partner/profiles/[id]', params: { id: created.id } });
    } catch (err) {
      setSaveState('error');
      setAutosaveError(err instanceof Error ? err.message : 'Could not save draft.');
    } finally {
      busyRef.current = false;
      setAction(null);
    }
  };

  const handlePublish = async () => {
    if (busyRef.current) return;
    const currentValues = getValues();
    const validationErrors = validateProfile(currentValues);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      if (firstKey) setStep(FIELD_STEP[firstKey] ?? 0);
      return;
    }
    const missing = missingForPublish(currentValues);
    if (missing.length) {
      const missingErrors: Record<string, string> = {};
      for (const item of missing) {
        missingErrors[item.key] = 'Required before publishing';
        if (item.key === 'loc_state') missingErrors.loc_city = 'Required before publishing';
      }
      setErrors(missingErrors);
      const firstMissing = missing[0];
      if (firstMissing) setStep(firstMissing.step);
      return;
    }

    busyRef.current = true;
    setAction('publish');
    try {
      if (isEdit && profileId) {
        await stopAutosave();
        const payload = toPartnerProfilePayload(getValues());
        await updatePartnerProfile(profileId, payload);
        await publishPartnerProfile(profileId);
        await invalidatePartnerQueries(queryClient, profileId);
        router.back();
        return;
      }

      const payload = toPartnerProfilePayload(getValues());
      const created = await createPartnerProfile(payload);
      queryClient.setQueryData(['partner', 'profile', created.id], created);
      try {
        await publishPartnerProfile(created.id);
        await invalidatePartnerQueries(queryClient, created.id);
        router.back();
      } catch (err) {
        await invalidatePartnerQueries(queryClient, created.id);
        router.replace({ pathname: '/partner/profiles/[id]', params: { id: created.id } });
      }
    } catch (err) {
      setAutosaveError(err instanceof Error ? err.message : 'Could not publish profile.');
    } finally {
      busyRef.current = false;
      setAction(null);
    }
  };

  const isEditReady = !isEdit || (profileQuery.data != null && loadedIdRef.current === profileId);
  if (isEdit && !isEditReady) {
    if (profileQuery.isError) {
      return (
        <Screen scroll>
          <PJText variant="h2">We couldn’t open this profile</PJText>
          <PJText variant="body" tone="secondary">
            {profileQuery.error instanceof Error ? profileQuery.error.message : 'Please try again.'}
          </PJText>
          <PJButton label="Back" variant="outline" onPress={() => router.back()} />
        </Screen>
      );
    }
    return (
      <Screen scroll>
        <PJLoadingIndicator message="Loading profile…" />
      </Screen>
    );
  }

  const age = calculateAge(values.date_of_birth);
  const readiness = readinessChecks(values);
  const missingCount = readiness.filter((item) => !item.ok).length;
  const previewPhotos = isEdit
    ? [...(profileQuery.data?.photos ?? [])]
        .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
        .map((photo) => ({ url: photo.thumbnail_url || photo.url, is_primary: photo.is_primary }))
    : pendingPhotos.map((photo) => ({ url: photo.uri, is_primary: photo.isPrimary }));

  const previewDetail = {
    id: profileId ?? 'draft',
    status: profileQuery.data?.status ?? 'draft',
    completion_percentage: profileQuery.data?.completion_percentage ?? 0,
    full_name: values.full_name.trim(),
    profile_for: values.profile_for,
    gender: values.gender,
    date_of_birth: values.date_of_birth || null,
    age,
    height_cm: intOrNull(values.height_cm),
    marital_status: values.marital_status,
    mother_tongue: values.mother_tongue.trim(),
    about: values.about.trim(),
    visibility: values.visibility,
    photos_private: Boolean(values.photos_private),
    show_income: Boolean(values.show_income),
    owner_type: 'partner',
    partner_id: null,
    is_locked: Boolean(profileQuery.data?.is_locked),
    contact_number: values.contact_number.trim(),
    whatsapp_number: values.whatsapp_number.trim(),
    hide_contact: Boolean(values.hide_contact),
    family_location: values.family_location.trim(),
    horoscope_notes: values.horoscope_notes.trim(),
    location: {
      country: values.loc_country.trim() || 'India',
      state: values.loc_state.trim(),
      city: values.loc_city.trim(),
    },
    religion: {
      religion: values.rel_religion.trim(),
      community: values.rel_community.trim(),
      sub_community: values.rel_sub_community.trim(),
      gothram: values.rel_gothram.trim(),
      raasi: values.rel_raasi.trim(),
      star: values.rel_star.trim(),
      manglik_status: values.rel_manglik_status,
    },
    education: {
      highest_education: values.edu_highest_education.trim(),
      field_of_study: values.edu_field_of_study.trim(),
      institution: values.edu_institution.trim(),
    },
    occupation: {
      occupation: values.occ_occupation.trim(),
      employer: values.occ_employer.trim(),
      employment_type: values.occ_employment_type.trim(),
      annual_income_min: intOrNull(values.occ_income_min),
      annual_income_max: intOrNull(values.occ_income_max),
      currency: 'INR',
    },
    family: {
      family_type: values.fam_family_type,
      family_status: values.fam_family_status,
      father_occupation: values.fam_father_occupation.trim(),
      mother_occupation: values.fam_mother_occupation.trim(),
      brothers: intOrNull(values.fam_brothers) ?? 0,
      sisters: intOrNull(values.fam_sisters) ?? 0,
    },
    lifestyle: null,
    preferences: {
      min_age: intOrNull(values.pref_min_age) ?? 21,
      max_age: intOrNull(values.pref_max_age) ?? 40,
      min_height_cm: intOrNull(values.pref_min_height_cm),
      max_height_cm: intOrNull(values.pref_max_height_cm),
      min_income: intOrNull(values.pref_min_income),
      max_income: intOrNull(values.pref_max_income),
      religions: splitList(values.pref_religions),
      communities: splitList(values.pref_communities),
      mother_tongues: splitList(values.pref_mother_tongues),
      educations: splitList(values.pref_educations),
      occupations: splitList(values.pref_occupations),
      marital_statuses: values.pref_marital_statuses,
      states: splitList(values.pref_states),
      cities: splitList(values.pref_cities),
    },
    photos: isEdit
      ? [...(profileQuery.data?.photos ?? [])].sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
      : pendingPhotos.map((photo) => ({
          id: photo.key,
          url: photo.uri,
          thumbnail_url: photo.uri,
          is_primary: photo.isPrimary,
          is_private: photo.isPrivate,
          moderation_status: 'approved',
        })),
    verification_status: profileQuery.data?.verification_status ?? 'pending',
    verified: profileQuery.data?.verified ?? false,
    created_at: profileQuery.data?.created_at ?? new Date().toISOString(),
    updated_at: profileQuery.data?.updated_at ?? new Date().toISOString(),
    business_id: partner?.id ?? '',
    business_name: partner?.business_name ?? '',
    logo_url: partner?.logo_url ?? '',
    is_publicly_visible: profileQuery.data?.is_publicly_visible ?? false,
    profile_views: profileQuery.data?.profile_views ?? 0,
    interests_received: profileQuery.data?.interests_received ?? 0,
    pending_interests: profileQuery.data?.pending_interests ?? 0,
    missing_for_publish: [],
  } as any;

  const stepErrors = Object.fromEntries(
    Object.entries(errors).filter(([key]) => (FIELD_STEP[key] ?? 0) === step)
  );

  const savedLabel =
    saveState === 'saving'
      ? 'Saving…'
      : saveState === 'error'
        ? autosaveError ?? 'Autosave paused'
        : unsaved
          ? 'Unsaved changes'
          : savedAt
            ? `Saved ${timeAgo(savedAt)}`
            : 'Changes save automatically';

  const renderField = (label: string, name: keyof ProfileFormValues, props: any = {}) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur } }) => (
        <PJTextInput
          label={label}
          value={typeof value === 'string' ? value : ''}
          onChangeText={onChange}
          onBlur={onBlur}
          error={errors[name]}
          {...props}
        />
      )}
    />
  );

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <PJText variant="label" tone="primary">
            ← My Profiles
          </PJText>
        </Pressable>
        <View style={styles.titleRow}>
          <PJText variant="h1">{isEdit ? 'Edit profile' : 'Add new profile'}</PJText>
          {isEdit && profileQuery.data ? <StatusPill status={profileQuery.data.status} isLocked={profileQuery.data.is_locked} /> : null}
        </View>
        {isEdit ? (
          <PJText variant="caption" tone={saveState === 'error' ? 'error' : unsaved ? 'secondary' : 'success'}>
            {savedLabel}
          </PJText>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stepper}>
        {STEPS.map((label, index) => (
          <Pressable
            key={label}
            onPress={() => jumpToStep(index)}
            style={[
              styles.stepChip,
              {
                backgroundColor: index === step ? theme.colors.primary : theme.colors.surface,
                borderColor: index === step ? theme.colors.primary : theme.colors.border,
              },
            ]}>
            <PJText variant="caption" weight="semibold" style={{ color: index === step ? theme.colors.textOnPrimary : theme.colors.textPrimary }}>
              {index + 1}. {label}
            </PJText>
          </Pressable>
        ))}
      </ScrollView>

      <PJText variant="h3" style={styles.stepTitle}>
        {STEPS[step]}
      </PJText>

      {Object.keys(stepErrors).length > 0 ? (
        <PJNotice tone="error" message="Please fix the highlighted fields before continuing." />
      ) : null}

      <View style={styles.form}>
        {step === 0 ? (
          <>
            {renderField('Full name', 'full_name', { maxLength: 120 })}
            <Controller
              control={control}
              name="profile_for"
              render={({ field: { value, onChange } }) => (
                <PJChoiceField
                  label="Profile created by"
                  options={Object.entries(PROFILE_FOR_LABELS).map(([value, label]) => ({ value, label }))}
                  value={value}
                  onChange={onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="gender"
              render={({ field: { value, onChange } }) => (
                <PJChoiceField
                  label="Gender"
                  required
                  options={GENDER_OPTIONS}
                  value={value}
                  onChange={onChange}
                  error={errors.gender}
                />
              )}
            />
            {renderField('Date of birth (YYYY-MM-DD)', 'date_of_birth', {
              keyboardType: 'numbers-and-punctuation',
              maxLength: 10,
              helperText: age != null ? (age >= 18 ? `Age: ${age} years` : `Age ${age} — must be 18+`) : 'Age is calculated automatically.',
            })}
            <HeightField
              value={values.height_cm}
              onChange={(next) => setValue('height_cm', next, { shouldDirty: true })}
              required
              error={errors.height_cm}
            />
            <Controller
              control={control}
              name="marital_status"
              render={({ field: { value, onChange } }) => (
                <PJChoiceField
                  label="Marital status"
                  required
                  options={MARITAL_OPTIONS}
                  value={value}
                  onChange={onChange}
                  error={errors.marital_status}
                />
              )}
            />
            {renderField('Country', 'loc_country', { maxLength: 64 })}
            {renderField('State', 'loc_state', { maxLength: 80 })}
            {renderField('City', 'loc_city', { maxLength: 80 })}
            {renderField('About', 'about', { multiline: true, numberOfLines: 4, maxLength: 2000, style: { minHeight: 96, textAlignVertical: 'top' } })}
          </>
        ) : null}

        {step === 1 ? (
          <>
            {renderField('Highest education', 'edu_highest_education', { maxLength: 96 })}
            {renderField('Field of study', 'edu_field_of_study', { maxLength: 96 })}
            {renderField('Institution', 'edu_institution', { maxLength: 120 })}
            {renderField('Occupation', 'occ_occupation', { maxLength: 96 })}
            {renderField('Employer', 'occ_employer', { maxLength: 120 })}
            <Controller
              control={control}
              name="occ_employment_type"
              render={({ field: { value, onChange } }) => (
                <PJChoiceField label="Employment type" options={EMPLOYMENT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))} value={value} onChange={onChange} />
              )}
            />
            {renderField('Annual income min (₹)', 'occ_income_min', { keyboardType: 'number-pad' })}
            {renderField('Annual income max (₹)', 'occ_income_max', { keyboardType: 'number-pad' })}
            <Controller
              control={control}
              name="show_income"
              render={({ field: { value, onChange } }) => (
                <Pressable onPress={() => onChange(!value)} style={styles.toggleRow}>
                  <View style={[styles.checkbox, { borderColor: value ? theme.colors.primary : theme.colors.border, backgroundColor: value ? theme.colors.primary : theme.colors.surface }]}>
                    {value ? <PJText variant="caption" tone="inverse">✓</PJText> : null}
                  </View>
                  <PJText variant="body">Show annual income on profile</PJText>
                </Pressable>
              )}
            />
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Controller
              control={control}
              name="fam_family_type"
              render={({ field: { value, onChange } }) => (
                <PJChoiceField label="Family type" options={FAMILY_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))} value={value} onChange={onChange} />
              )}
            />
            <Controller
              control={control}
              name="fam_family_status"
              render={({ field: { value, onChange } }) => (
                <PJChoiceField label="Family status" options={FAMILY_STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))} value={value} onChange={onChange} />
              )}
            />
            {renderField("Father's occupation", 'fam_father_occupation', { maxLength: 96 })}
            {renderField("Mother's occupation", 'fam_mother_occupation', { maxLength: 96 })}
            {renderField('Brothers', 'fam_brothers', { keyboardType: 'number-pad' })}
            {renderField('Sisters', 'fam_sisters', { keyboardType: 'number-pad' })}
            {renderField('Family location', 'family_location', { maxLength: 160 })}
          </>
        ) : null}

        {step === 3 ? (
          <>
            {renderField('Religion', 'rel_religion', { maxLength: 64 })}
            {renderField('Mother tongue', 'mother_tongue', { maxLength: 64 })}
            {renderField('Caste / Community', 'rel_community', { maxLength: 80 })}
            {renderField('Sub-caste', 'rel_sub_community', { maxLength: 80 })}
            {renderField('Gothram', 'rel_gothram', { maxLength: 64 })}
            {renderField('Raasi', 'rel_raasi', { maxLength: 40 })}
            {renderField('Nakshatram (Star)', 'rel_star', { maxLength: 40 })}
            <Controller
              control={control}
              name="rel_manglik_status"
              render={({ field: { value, onChange } }) => (
                <PJChoiceField label="Manglik status" options={MANGLIK_OPTIONS} value={value} onChange={onChange} />
              )}
            />
            {renderField('Horoscope details', 'horoscope_notes', { multiline: true, numberOfLines: 3, maxLength: 1000, style: { minHeight: 80, textAlignVertical: 'top' } })}
          </>
        ) : null}

        {step === 4 ? (
          <>
            {renderField('Minimum age', 'pref_min_age', { keyboardType: 'number-pad' })}
            {renderField('Maximum age', 'pref_max_age', { keyboardType: 'number-pad' })}
            <HeightField
              label="Minimum height"
              optional
              value={values.pref_min_height_cm}
              onChange={(next) => setValue('pref_min_height_cm', next, { shouldDirty: true })}
              error={errors.pref_min_height_cm}
            />
            <HeightField
              label="Maximum height"
              optional
              value={values.pref_max_height_cm}
              onChange={(next) => setValue('pref_max_height_cm', next, { shouldDirty: true })}
              error={errors.pref_max_height_cm}
            />
            {renderField('Minimum income (₹)', 'pref_min_income', { keyboardType: 'number-pad' })}
            {renderField('Maximum income (₹)', 'pref_max_income', { keyboardType: 'number-pad' })}
            {renderField('Preferred religions (comma separated)', 'pref_religions', { maxLength: 500 })}
            {renderField('Preferred communities (comma separated)', 'pref_communities', { maxLength: 500 })}
            {renderField('Preferred mother tongues (comma separated)', 'pref_mother_tongues', { maxLength: 500 })}
            {renderField('Preferred education (comma separated)', 'pref_educations', { maxLength: 500 })}
            {renderField('Preferred occupations (comma separated)', 'pref_occupations', { maxLength: 500 })}
            {renderField('Preferred states (comma separated)', 'pref_states', { maxLength: 500 })}
            {renderField('Preferred cities (comma separated)', 'pref_cities', { maxLength: 500 })}
            <Controller
              control={control}
              name="pref_marital_statuses"
              render={({ field: { value, onChange } }) => (
                <PJChoiceField
                  label="Acceptable marital statuses"
                  options={MARITAL_OPTIONS}
                  value={value}
                  onChange={onChange}
                  multiple
                />
              )}
            />
          </>
        ) : null}

        {step === 5 ? (
          <>
            {isEdit && profileId ? (
              <PartnerPhotoManager
                profileId={profileId}
                photos={profileQuery.data?.photos ?? []}
                onChanged={async () => {
                  await queryClient.invalidateQueries({ queryKey: ['partner', 'profile', profileId] });
                }}
              />
            ) : (
              <View style={styles.photoSection}>
                <PJText variant="body" tone="secondary">
                  Photos are uploaded when you save the draft or publish.
                </PJText>
                <PJButton
                  label="Add photos"
                  variant="outline"
                  onPress={async () => {
                    const { pickImages, imageAssetProblem } = await import('@/features/partner/utils/pickImage');
                    const { assets, error } = await pickImages({ multiple: true, selectionLimit: 10 - pendingPhotos.length });
                    if (error) return;
                    const accepted = assets.filter((asset) => !imageAssetProblem(asset));
                    setPendingPhotos((current) => {
                      const combined = [
                        ...current,
                        ...accepted.map((asset, index) => ({
                          key: `${asset.uri}-${Date.now()}-${index}`,
                          uri: asset.uri,
                          isPrimary: false,
                          isPrivate: false,
                        })),
                      ];
                      if (combined.length && !combined.some((item) => item.isPrimary)) {
                        const first = combined[0];
                        if (first) first.isPrimary = true;
                      }
                      return combined.slice(0, 10);
                    });
                  }}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoRow}>
                  {pendingPhotos.map((photo) => (
                    <View key={photo.key} style={styles.pendingPhoto}>
                      <Image source={{ uri: photo.uri }} style={styles.pendingImage} contentFit="cover" contentPosition="top" />
                      <PJButton
                        label={photo.isPrimary ? 'Primary' : 'Make primary'}
                        variant="ghost"
                        onPress={() =>
                          setPendingPhotos((current) =>
                            current.map((item) => ({ ...item, isPrimary: item.key === photo.key }))
                          )
                        }
                      />
                      <PJButton
                        label={photo.isPrivate ? 'Private' : 'Make private'}
                        variant="ghost"
                        onPress={() =>
                          setPendingPhotos((current) =>
                            current.map((item) =>
                              item.key === photo.key ? { ...item, isPrivate: !item.isPrivate } : item
                            )
                          )
                        }
                      />
                      <PJButton
                        label="Remove"
                        variant="ghost"
                        onPress={() =>
                          setPendingPhotos((current) => {
                            const rest = current.filter((item) => item.key !== photo.key);
                            if (rest.length && !rest.some((item) => item.isPrimary)) {
                              const first = rest[0];
                              if (first) first.isPrimary = true;
                            }
                            return rest;
                          })
                        }
                      />
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {renderField('Contact number', 'contact_number', { keyboardType: 'number-pad', maxLength: 20 })}
            {renderField('WhatsApp number', 'whatsapp_number', { keyboardType: 'number-pad', maxLength: 20 })}
            <Controller
              control={control}
              name="hide_contact"
              render={({ field: { value, onChange } }) => (
                <Pressable onPress={() => onChange(!value)} style={styles.toggleRow}>
                  <View style={[styles.checkbox, { borderColor: value ? theme.colors.primary : theme.colors.border, backgroundColor: value ? theme.colors.primary : theme.colors.surface }]}>
                    {value ? <PJText variant="caption" tone="inverse">✓</PJText> : null}
                  </View>
                  <PJText variant="body">Hide contact number from public discovery</PJText>
                </Pressable>
              )}
            />
            <Controller
              control={control}
              name="visibility"
              render={({ field: { value, onChange } }) => (
                <PJChoiceField
                  label="Profile visibility"
                  options={VISIBILITY_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  value={value}
                  onChange={onChange}
                />
              )}
            />
          </>
        ) : null}
      </View>

      <View style={styles.navRow}>
        <PJButton label="Back" variant="outline" onPress={goBack} disabled={step === 0 || action !== null} />
        {step < STEPS.length - 1 ? (
          <PJButton label={`Next: ${STEPS[step + 1]}`} onPress={goNext} disabled={action !== null} />
        ) : (
          <PJButton label="Publish Profile" onPress={() => void handlePublish()} loading={action === 'publish'} disabled={action !== null} />
        )}
      </View>

      <View style={styles.saveRow}>
        <PJButton label="Save as Draft" variant="ghost" onPress={() => void handleSaveDraft()} loading={action === 'save'} disabled={action !== null} />
        <PJButton label="Preview" variant="ghost" onPress={() => setPreviewOpen(true)} disabled={action !== null} />
      </View>

      <PJBottomSheet visible={previewOpen} onClose={() => setPreviewOpen(false)} title="Profile preview" maxHeight="92%">
        <PartnerProfilePreview profile={previewDetail as any} />
        <View style={styles.previewActions}>
          <PJButton label="Close" variant="outline" onPress={() => setPreviewOpen(false)} />
          <PJButton label="Publish" onPress={() => { setPreviewOpen(false); void handlePublish(); }} loading={action === 'publish'} disabled={action !== null} />
        </View>
      </PJBottomSheet>
    </Screen>
  );
}

import { Image } from 'expo-image';

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  stepper: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  stepChip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  stepTitle: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  navRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  saveRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoSection: {
    gap: spacing.sm,
  },
  photoRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  pendingPhoto: {
    width: 150,
    gap: spacing.xs,
  },
  pendingImage: {
    width: 150,
    height: 190,
    borderRadius: radius.md,
  },
  previewActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
