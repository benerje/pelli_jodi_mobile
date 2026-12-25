import type {
  PartnerProfileDetail,
  PartnerProfileWrite,
} from '@/services/api/partner';
import { isValidPhoneNumber } from '@/features/partner/schemas';

import { calculateAge } from '@/features/partner/utils/format';

// ----------------------------------------------------------------------------- labels & options
export const PROFILE_FOR_OPTIONS = ['self', 'son', 'daughter', 'sibling', 'relative'] as const;

export const PROFILE_FOR_LABELS: Record<string, string> = {
  self: 'Self',
  son: 'Son',
  daughter: 'Daughter',
  sibling: 'Sibling',
  relative: 'Relative',
};

export const GENDER_LABELS: Record<string, string> = { male: 'Male', female: 'Female' };
export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

export const MARITAL_STATUS_LABELS: Record<string, string> = {
  never_married: 'Never married',
  divorced: 'Divorced',
  widowed: 'Widowed',
  awaiting_divorce: 'Awaiting divorce',
};
export const MARITAL_OPTIONS = Object.entries(MARITAL_STATUS_LABELS).map(([value, label]) => ({ value, label }));

export const MANGLIK_LABELS: Record<string, string> = {
  yes: 'Manglik',
  no: 'Non-Manglik',
  dont_know: "Don't know",
  partial: 'Partially Manglik',
};
export const MANGLIK_OPTIONS = Object.entries(MANGLIK_LABELS).map(([value, label]) => ({ value, label }));

export const EMPLOYMENT_OPTIONS = [
  { value: 'private_sector', label: 'Private sector' },
  { value: 'government', label: 'Government / Public sector' },
  { value: 'business', label: 'Business owner' },
  { value: 'self_employed', label: 'Self employed / Freelancer' },
  { value: 'professional', label: 'Doctor / Lawyer / CA / Architect' },
  { value: 'not_working', label: 'Not working' },
  { value: 'other', label: 'Other' },
];

export const FAMILY_TYPE_OPTIONS = [
  { value: 'nuclear', label: 'Nuclear family' },
  { value: 'joint', label: 'Joint family' },
  { value: 'other', label: 'Other' },
];

export const FAMILY_STATUS_OPTIONS = [
  { value: 'lower_middle_class', label: 'Lower middle class' },
  { value: 'middle_class', label: 'Middle class' },
  { value: 'upper_middle_class', label: 'Upper middle class' },
  { value: 'affluent', label: 'Rich / Affluent' },
  { value: 'other', label: 'Other' },
];

export const VISIBILITY_OPTIONS = [
  { value: 'public', label: 'Public — discoverable by members' },
  { value: 'hidden', label: 'Hidden — removed from discovery' },
];

const PROFILE_FOR_VALUES = new Set<string>(PROFILE_FOR_OPTIONS);
const MARITAL_VALUES = new Set(Object.keys(MARITAL_STATUS_LABELS));

// ----------------------------------------------------------------------------- form model
export type ProfileFormValues = {
  full_name: string;
  profile_for: string;
  gender: string;
  date_of_birth: string;
  height_cm: string;
  marital_status: string;
  mother_tongue: string;
  about: string;
  contact_number: string;
  whatsapp_number: string;
  hide_contact: boolean;
  visibility: string;
  photos_private: boolean;
  show_income: boolean;
  family_location: string;
  horoscope_notes: string;
  loc_country: string;
  loc_state: string;
  loc_city: string;
  rel_religion: string;
  rel_community: string;
  rel_sub_community: string;
  rel_gothram: string;
  rel_raasi: string;
  rel_star: string;
  rel_manglik_status: string;
  edu_highest_education: string;
  edu_field_of_study: string;
  edu_institution: string;
  occ_occupation: string;
  occ_employer: string;
  occ_employment_type: string;
  occ_income_min: string;
  occ_income_max: string;
  fam_family_type: string;
  fam_family_status: string;
  fam_father_occupation: string;
  fam_mother_occupation: string;
  fam_brothers: string;
  fam_sisters: string;
  pref_min_age: string;
  pref_max_age: string;
  pref_min_height_cm: string;
  pref_max_height_cm: string;
  pref_min_income: string;
  pref_max_income: string;
  pref_religions: string;
  pref_communities: string;
  pref_mother_tongues: string;
  pref_educations: string;
  pref_occupations: string;
  pref_states: string;
  pref_cities: string;
  pref_marital_statuses: string[];
};

export const emptyProfileValues = (): ProfileFormValues => ({
  full_name: '',
  profile_for: 'self',
  gender: '',
  date_of_birth: '',
  height_cm: '',
  marital_status: '',
  mother_tongue: '',
  about: '',
  contact_number: '',
  whatsapp_number: '',
  hide_contact: true,
  visibility: 'public',
  photos_private: false,
  show_income: true,
  family_location: '',
  horoscope_notes: '',
  loc_country: 'India',
  loc_state: '',
  loc_city: '',
  rel_religion: '',
  rel_community: '',
  rel_sub_community: '',
  rel_gothram: '',
  rel_raasi: '',
  rel_star: '',
  rel_manglik_status: '',
  edu_highest_education: '',
  edu_field_of_study: '',
  edu_institution: '',
  occ_occupation: '',
  occ_employer: '',
  occ_employment_type: '',
  occ_income_min: '',
  occ_income_max: '',
  fam_family_type: '',
  fam_family_status: '',
  fam_father_occupation: '',
  fam_mother_occupation: '',
  fam_brothers: '',
  fam_sisters: '',
  pref_min_age: '21',
  pref_max_age: '40',
  pref_min_height_cm: '',
  pref_max_height_cm: '',
  pref_min_income: '',
  pref_max_income: '',
  pref_religions: '',
  pref_communities: '',
  pref_mother_tongues: '',
  pref_educations: '',
  pref_occupations: '',
  pref_states: '',
  pref_cities: '',
  pref_marital_statuses: [],
});

export const FIELD_STEP: Record<string, number> = {
  full_name: 0, profile_for: 0, gender: 0, date_of_birth: 0, height_cm: 0, marital_status: 0,
  loc_country: 0, loc_state: 0, loc_city: 0, about: 0,
  edu_highest_education: 1, edu_field_of_study: 1, edu_institution: 1, occ_occupation: 1, occ_employer: 1,
  occ_employment_type: 1, occ_income_min: 1, occ_income_max: 1,
  fam_family_type: 2, fam_family_status: 2, fam_father_occupation: 2, fam_mother_occupation: 2,
  fam_brothers: 2, fam_sisters: 2, family_location: 2,
  rel_religion: 3, rel_community: 3, rel_sub_community: 3, rel_gothram: 3, rel_raasi: 3, rel_star: 3,
  rel_manglik_status: 3, mother_tongue: 3, horoscope_notes: 3,
  pref_min_age: 4, pref_max_age: 4, pref_min_height_cm: 4, pref_max_height_cm: 4, pref_min_income: 4,
  pref_max_income: 4, pref_religions: 4, pref_communities: 4, pref_mother_tongues: 4, pref_educations: 4,
  pref_occupations: 4, pref_marital_statuses: 4, pref_states: 4, pref_cities: 4,
  contact_number: 5, whatsapp_number: 5,
};

// ----------------------------------------------------------------------------- payload helpers
const cleanText = (value?: string | null): string => (value ?? '').trim();

const intOrNull = (value?: string | null): number | null => {
  const text = (value ?? '').trim();
  if (!text) return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
};

const parseOptionalInt = (value?: string | null): number | null => {
  const text = (value ?? '').trim();
  if (!text) return null;
  if (!/^-?\d+$/.test(text)) return null;
  return Number(text);
};

export function splitList(value?: string | null): string[] {
  const result: string[] = [];
  for (const raw of (value ?? '').split(',')) {
    const item = raw.trim();
    if (item && !result.includes(item)) result.push(item);
  }
  return result;
}

const listString = (items?: string[] | null): string => (items ?? []).join(', ');
const cleanStatusList = (items?: string[] | null): string[] =>
  (items ?? []).map((item) => item.trim()).filter(Boolean);

const profileForValue = (value: string): string => (PROFILE_FOR_VALUES.has(value) ? value : 'self');

export function formFromDetail(profile: PartnerProfileDetail): ProfileFormValues {
  const pref = profile.preferences;
  const numStr = (value: number | null | undefined) => (value == null ? '' : String(value));
  const marital = profile.marital_status && MARITAL_VALUES.has(profile.marital_status) ? profile.marital_status : '';
  const gender = profile.gender === 'male' || profile.gender === 'female' ? profile.gender : '';
  return {
    full_name: profile.full_name ?? '',
    profile_for: profileForValue(profile.profile_for),
    gender,
    date_of_birth: (profile.date_of_birth ?? '').slice(0, 10),
    height_cm: numStr(profile.height_cm),
    marital_status: marital,
    mother_tongue: profile.mother_tongue ?? '',
    about: profile.about ?? '',
    contact_number: profile.contact_number ?? '',
    whatsapp_number: profile.whatsapp_number ?? '',
    hide_contact: Boolean(profile.hide_contact),
    visibility: profile.visibility === 'hidden' ? 'hidden' : 'public',
    photos_private: Boolean(profile.photos_private),
    show_income: Boolean(profile.show_income),
    family_location: profile.family_location ?? '',
    horoscope_notes: profile.horoscope_notes ?? '',
    loc_country: profile.location?.country || 'India',
    loc_state: profile.location?.state ?? '',
    loc_city: profile.location?.city ?? '',
    rel_religion: profile.religion?.religion ?? '',
    rel_community: profile.religion?.community ?? '',
    rel_sub_community: profile.religion?.sub_community ?? '',
    rel_gothram: profile.religion?.gothram ?? '',
    rel_raasi: profile.religion?.raasi ?? '',
    rel_star: profile.religion?.star ?? '',
    rel_manglik_status: profile.religion?.manglik_status ?? '',
    edu_highest_education: profile.education?.highest_education ?? '',
    edu_field_of_study: profile.education?.field_of_study ?? '',
    edu_institution: profile.education?.institution ?? '',
    occ_occupation: profile.occupation?.occupation ?? '',
    occ_employer: profile.occupation?.employer ?? '',
    occ_employment_type: profile.occupation?.employment_type ?? '',
    occ_income_min: numStr(profile.occupation?.annual_income_min),
    occ_income_max: numStr(profile.occupation?.annual_income_max),
    fam_family_type: profile.family?.family_type ?? '',
    fam_family_status: profile.family?.family_status ?? '',
    fam_father_occupation: profile.family?.father_occupation ?? '',
    fam_mother_occupation: profile.family?.mother_occupation ?? '',
    fam_brothers: profile.family?.brothers == null ? '' : String(profile.family.brothers),
    fam_sisters: profile.family?.sisters == null ? '' : String(profile.family.sisters),
    pref_min_age: pref ? String(pref.min_age) : '21',
    pref_max_age: pref ? String(pref.max_age) : '40',
    pref_min_height_cm: numStr(pref?.min_height_cm),
    pref_max_height_cm: numStr(pref?.max_height_cm),
    pref_min_income: numStr(pref?.min_income),
    pref_max_income: numStr(pref?.max_income),
    pref_religions: listString(pref?.religions),
    pref_communities: listString(pref?.communities),
    pref_mother_tongues: listString(pref?.mother_tongues),
    pref_educations: listString(pref?.educations),
    pref_occupations: listString(pref?.occupations),
    pref_states: listString(pref?.states),
    pref_cities: listString(pref?.cities),
    pref_marital_statuses: [...(pref?.marital_statuses ?? [])],
  };
}

/**
 * Builds the PATCH/POST payload. The backend omits keys sent as `null`, so `gender` and
 * `marital_status` are only included when they hold a valid value, while clearable strings are
 * sent as `''`.
 */
export function toPartnerProfilePayload(values: ProfileFormValues): PartnerProfileWrite {
  const payload: PartnerProfileWrite = {
    full_name: cleanText(values.full_name),
    profile_for: profileForValue(values.profile_for),
    date_of_birth: values.date_of_birth.trim() || null,
    height_cm: intOrNull(values.height_cm),
    mother_tongue: cleanText(values.mother_tongue),
    about: cleanText(values.about),
    visibility: values.visibility === 'hidden' ? 'hidden' : 'public',
    photos_private: Boolean(values.photos_private),
    show_income: Boolean(values.show_income),
    location: {
      country: cleanText(values.loc_country) || 'India',
      state: cleanText(values.loc_state),
      city: cleanText(values.loc_city),
    },
    religion: {
      religion: cleanText(values.rel_religion),
      community: cleanText(values.rel_community),
      sub_community: cleanText(values.rel_sub_community),
      gothram: cleanText(values.rel_gothram),
      raasi: cleanText(values.rel_raasi),
      star: cleanText(values.rel_star),
      manglik_status: cleanText(values.rel_manglik_status),
    },
    education: {
      highest_education: cleanText(values.edu_highest_education),
      field_of_study: cleanText(values.edu_field_of_study),
      institution: cleanText(values.edu_institution),
    },
    occupation: {
      occupation: cleanText(values.occ_occupation),
      employer: cleanText(values.occ_employer),
      employment_type: cleanText(values.occ_employment_type),
      annual_income_min: intOrNull(values.occ_income_min),
      annual_income_max: intOrNull(values.occ_income_max),
      currency: 'INR',
    },
    family: {
      family_type: cleanText(values.fam_family_type),
      family_status: cleanText(values.fam_family_status),
      father_occupation: cleanText(values.fam_father_occupation),
      mother_occupation: cleanText(values.fam_mother_occupation),
      brothers: intOrNull(values.fam_brothers) ?? 0,
      sisters: intOrNull(values.fam_sisters) ?? 0,
    },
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
      marital_statuses: cleanStatusList(values.pref_marital_statuses),
      states: splitList(values.pref_states),
      cities: splitList(values.pref_cities),
    },
    contact_number: cleanText(values.contact_number),
    whatsapp_number: cleanText(values.whatsapp_number),
    hide_contact: Boolean(values.hide_contact),
    family_location: cleanText(values.family_location),
    horoscope_notes: cleanText(values.horoscope_notes),
  };

  if (values.gender === 'male' || values.gender === 'female') {
    payload.gender = values.gender;
  }
  if (MARITAL_VALUES.has(values.marital_status)) {
    payload.marital_status = values.marital_status;
  }
  return payload;
}

// ----------------------------------------------------------------------------- validation
const LIST_FIELD_LIMITS: [keyof ProfileFormValues, string, number][] = [
  ['pref_religions', 'religions', 64],
  ['pref_communities', 'communities', 80],
  ['pref_mother_tongues', 'mother tongues', 64],
  ['pref_educations', 'education values', 96],
  ['pref_occupations', 'occupation values', 96],
  ['pref_marital_statuses', 'marital status values', 24],
  ['pref_states', 'states', 80],
  ['pref_cities', 'cities', 80],
];

export function validateProfile(values: ProfileFormValues): Record<string, string> {
  const errors: Record<string, string> = {};

  if (values.full_name.trim().length > 120) errors.full_name = 'Keep the name under 120 characters.';
  if (values.mother_tongue.trim().length > 64) errors.mother_tongue = 'Keep mother tongue under 64 characters.';

  if (values.date_of_birth.trim()) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date_of_birth.trim())) {
      errors.date_of_birth = 'Enter a valid date of birth (YYYY-MM-DD).';
    } else {
      const age = calculateAge(values.date_of_birth.trim());
      if (age == null) errors.date_of_birth = 'Enter a valid date of birth.';
      else if (age < 18) errors.date_of_birth = 'Profile must be at least 18 years old.';
      else if (age > 100) errors.date_of_birth = 'Date of birth must be within the last 100 years.';
    }
  }

  if (values.height_cm.trim()) {
    const height = parseOptionalInt(values.height_cm);
    if (height == null || height < 100 || height > 250) {
      errors.height_cm = 'Height must be a whole number between 100 and 250 cm.';
    }
  }

  if (values.about.trim().length > 2000) errors.about = 'Keep the about section under 2,000 characters.';
  if (values.family_location.trim().length > 160) errors.family_location = 'Keep family location under 160 characters.';
  if (values.horoscope_notes.trim().length > 1000) errors.horoscope_notes = 'Keep horoscope details under 1,000 characters.';

  // Career income
  const incomeMin = parseOptionalInt(values.occ_income_min);
  const incomeMax = parseOptionalInt(values.occ_income_max);
  if (values.occ_income_min.trim() && (incomeMin == null || incomeMin < 0)) {
    errors.occ_income_min = 'Enter a valid annual income (0 or more).';
  }
  if (values.occ_income_max.trim() && (incomeMax == null || incomeMax < 0)) {
    errors.occ_income_max = 'Enter a valid annual income (0 or more).';
  }
  if (!errors.occ_income_min && !errors.occ_income_max && incomeMin != null && incomeMax != null && incomeMin > incomeMax) {
    errors.occ_income_max = 'Maximum income cannot be less than minimum income.';
  }

  // Family
  const brothers = parseOptionalInt(values.fam_brothers);
  const sisters = parseOptionalInt(values.fam_sisters);
  if (values.fam_brothers.trim() && (brothers == null || brothers < 0)) errors.fam_brothers = 'Enter a whole number (0 or more).';
  if (values.fam_sisters.trim() && (sisters == null || sisters < 0)) errors.fam_sisters = 'Enter a whole number (0 or more).';

  // Preferences
  const minAge = values.pref_min_age.trim() ? parseOptionalInt(values.pref_min_age) : 21;
  const maxAge = values.pref_max_age.trim() ? parseOptionalInt(values.pref_max_age) : 40;
  if (minAge == null || minAge < 18 || minAge > 80) errors.pref_min_age = 'Minimum age must be between 18 and 80.';
  if (maxAge == null || maxAge < 18 || maxAge > 80) errors.pref_max_age = 'Maximum age must be between 18 and 80.';
  if (!errors.pref_min_age && !errors.pref_max_age && minAge != null && maxAge != null && minAge > maxAge) {
    errors.pref_max_age = 'Maximum age cannot be less than minimum age.';
  }

  const minHeight = parseOptionalInt(values.pref_min_height_cm);
  const maxHeight = parseOptionalInt(values.pref_max_height_cm);
  if (values.pref_min_height_cm.trim() && (minHeight == null || minHeight < 100 || minHeight > 250)) {
    errors.pref_min_height_cm = 'Height must be between 100 and 250 cm.';
  }
  if (values.pref_max_height_cm.trim() && (maxHeight == null || maxHeight < 100 || maxHeight > 250)) {
    errors.pref_max_height_cm = 'Height must be between 100 and 250 cm.';
  }
  if (!errors.pref_min_height_cm && !errors.pref_max_height_cm && minHeight != null && maxHeight != null && minHeight > maxHeight) {
    errors.pref_max_height_cm = 'Maximum height cannot be less than minimum height.';
  }

  const prefMinIncome = parseOptionalInt(values.pref_min_income);
  const prefMaxIncome = parseOptionalInt(values.pref_max_income);
  if (values.pref_min_income.trim() && (prefMinIncome == null || prefMinIncome < 0)) errors.pref_min_income = 'Enter a valid amount (0 or more).';
  if (values.pref_max_income.trim() && (prefMaxIncome == null || prefMaxIncome < 0)) errors.pref_max_income = 'Enter a valid amount (0 or more).';
  if (!errors.pref_min_income && !errors.pref_max_income && prefMinIncome != null && prefMaxIncome != null && prefMinIncome > prefMaxIncome) {
    errors.pref_max_income = 'Maximum income cannot be less than minimum income.';
  }

  for (const [key, label, limit] of LIST_FIELD_LIMITS) {
    const raw = values[key];
    const items = Array.isArray(raw) ? raw : typeof raw === 'string' ? splitList(raw) : [];
    if (items.length > 20) errors[key] = `Add up to 20 preferred ${label}.`;
    else if (items.some((item) => item.length > limit)) errors[key] = `Each preferred ${label} must be under ${limit} characters.`;
  }

  if (!isValidPhoneNumber(values.contact_number)) errors.contact_number = 'Enter a valid phone number (10–15 digits).';
  if (!isValidPhoneNumber(values.whatsapp_number)) errors.whatsapp_number = 'Enter a valid phone number (10–15 digits).';

  return errors;
}

export function errorsForStep(errors: Record<string, string>, step: number): Record<string, string> {
  const filtered: Record<string, string> = {};
  for (const [key, message] of Object.entries(errors)) {
    if ((FIELD_STEP[key] ?? 0) === step) filtered[key] = message;
  }
  return filtered;
}

export type MissingItem = { key: string; label: string; step: number };

export function missingForPublish(values: ProfileFormValues): MissingItem[] {
  const missing: MissingItem[] = [];
  if (!values.full_name.trim()) missing.push({ key: 'full_name', label: 'Full name', step: 0 });
  if (values.gender !== 'male' && values.gender !== 'female') missing.push({ key: 'gender', label: 'Gender', step: 0 });
  const age = calculateAge(values.date_of_birth);
  if (!values.date_of_birth.trim() || age == null || age < 18) {
    missing.push({ key: 'date_of_birth', label: 'Date of birth (18+)', step: 0 });
  }
  if (!values.height_cm.trim()) missing.push({ key: 'height_cm', label: 'Height', step: 0 });
  if (!values.marital_status) missing.push({ key: 'marital_status', label: 'Marital status', step: 0 });
  if (!values.loc_state.trim() || !values.loc_city.trim()) {
    missing.push({ key: 'loc_state', label: 'Location (state and city)', step: 0 });
  }
  if (!values.rel_religion.trim()) missing.push({ key: 'rel_religion', label: 'Religion', step: 3 });
  if (!values.edu_highest_education.trim()) missing.push({ key: 'edu_highest_education', label: 'Education', step: 1 });
  return missing;
}

export type ReadinessItem = { key: string; label: string; ok: boolean; step: number };

export function readinessChecks(values: ProfileFormValues): ReadinessItem[] {
  const age = calculateAge(values.date_of_birth);
  return [
    { key: 'full_name', label: 'Full name', ok: Boolean(values.full_name.trim()), step: 0 },
    { key: 'gender', label: 'Gender', ok: values.gender === 'male' || values.gender === 'female', step: 0 },
    { key: 'date_of_birth', label: 'Date of birth (18+)', ok: age != null && age >= 18, step: 0 },
    { key: 'height_cm', label: 'Height', ok: Boolean(values.height_cm.trim()), step: 0 },
    { key: 'marital_status', label: 'Marital status', ok: Boolean(values.marital_status), step: 0 },
    { key: 'loc_state', label: 'State & city', ok: Boolean(values.loc_state.trim() && values.loc_city.trim()), step: 0 },
    { key: 'rel_religion', label: 'Religion', ok: Boolean(values.rel_religion.trim()), step: 3 },
    { key: 'edu_highest_education', label: 'Education', ok: Boolean(values.edu_highest_education.trim()), step: 1 },
  ];
}
