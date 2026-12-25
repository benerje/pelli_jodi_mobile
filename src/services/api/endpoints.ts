import { apiClient } from './client';
import { useSessionStore } from '@/store/sessionStore';
import type { MyProfile, ProfilePhoto, UpdateMyProfileInput } from '@/types/account';
import type { ChatMessage, Conversation } from '@/types/chat';
import type { SearchFilters } from '@/types/filters';
import type { AppNotification, NotificationKind } from '@/types/notification';
import type { InterestStatus, MatchProfile } from '@/types/profile';

/** Data access boundary for every screen. All data comes from the FastAPI backend. */

type ApiPhoto = {
  id: string;
  url: string;
  thumbnail_url: string;
  is_primary: boolean;
  is_private: boolean;
  moderation_status: string;
};

type ApiInterestState = { id: string; status: string; direction: 'sent' | 'received' } | null;

type ApiProfile = {
  id: string;
  full_name: string;
  age: number | null;
  height_cm: number | null;
  marital_status: string;
  mother_tongue: string;
  city: string;
  state: string;
  religion: string;
  community: string;
  highest_education: string;
  occupation: string;
  primary_photo: ApiPhoto | null;
  photos_private: boolean;
  is_shortlisted: boolean;
  interest_status: ApiInterestState;
  verified?: boolean;
  about?: string;
  photos?: ApiPhoto[];
  income_range?: { min: number | null; max: number | null; currency: string } | null;
  business?: { id: string; business_name: string; logo_url: string; verified: boolean } | null;
};

type ApiInterest = {
  id: string;
  status: string;
  direction: 'sent' | 'received';
  message: string;
  created_at: string;
  profile: ApiProfile;
};

type ApiConversation = {
  id: string;
  profile: ApiProfile;
  unread_count: number;
  last_message: { body: string; sender_id: string | null; created_at: string } | null;
};

type ApiMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  is_read: boolean;
  created_at: string;
};

function formatHeight(cm: number | null): string {
  if (!cm) return '';
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches - feet * 12);
  return `${feet}'${inches}"`;
}

function heightToCm(value: string): number | undefined {
  const trimmed = value.trim();
  if (/^\d{3}$/.test(trimmed)) return Number(trimmed);
  const match = trimmed.match(/(\d)\s*'\s*(\d{1,2})/);
  if (!match) return undefined;
  return Math.round((Number(match[1]) * 12 + Number(match[2])) * 2.54);
}

function formatIncome(range: ApiProfile['income_range']): string {
  if (!range || range.max == null) return 'Not disclosed';
  const toLakh = (value: number) => Number((value / 100000).toFixed(1)).toString();
  if (range.min != null && range.min !== range.max) {
    return `₹${toLakh(range.min)}–${toLakh(range.max)} lakh`;
  }
  return `₹${toLakh(range.max)} lakh`;
}

function mapInterestStatus(state: ApiInterestState): InterestStatus {
  if (!state) return 'none';
  if (state.status === 'accepted') return 'connected';
  return state.direction === 'sent' ? 'sent' : 'received';
}

function mapProfile(profile: ApiProfile): MatchProfile {
  const primary = profile.primary_photo;
  return {
    id: profile.id,
    name: profile.full_name,
    age: profile.age ?? 0,
    height: formatHeight(profile.height_cm),
    location: [profile.city, profile.state].filter(Boolean).join(', '),
    education: profile.highest_education,
    occupation: profile.occupation,
    introduction: profile.about ?? '',
    photoUrl: primary?.url ?? null,
    photos: profile.photos?.map((photo) => photo.url) ?? (primary ? [primary.url] : []),
    verified: profile.verified ?? false,
    photosPrivate: profile.photos_private,
    religion: profile.religion,
    community: profile.community,
    motherTongue: profile.mother_tongue,
    maritalStatus: profile.marital_status,
    annualIncome: formatIncome(profile.income_range),
    interestStatus: mapInterestStatus(profile.interest_status),
    shortlisted: profile.is_shortlisted,
    business: profile.business
      ? {
          id: profile.business.id,
          name: profile.business.business_name,
          logoUrl: profile.business.logo_url || null,
          verified: profile.business.verified,
        }
      : null,
  };
}

function mapPhoto(photo: ApiPhoto): ProfilePhoto {
  return { id: photo.id, uri: photo.url, isMain: photo.is_primary, isPrivate: photo.is_private };
}

function mapConversation(conversation: ApiConversation): Conversation {
  return {
    id: conversation.id,
    profileId: conversation.profile.id,
    name: conversation.profile.full_name,
    photoUrl: conversation.profile.primary_photo?.url ?? null,
    verified: conversation.profile.verified ?? false,
    online: false,
    lastMessage: conversation.last_message?.body ?? '',
    lastMessageAt: conversation.last_message?.created_at ?? '',
    unreadCount: conversation.unread_count,
  };
}

function mapMessage(message: ApiMessage): ChatMessage {
  return {
    id: message.id,
    conversationId: message.conversation_id,
    text: message.body,
    sentAt: message.created_at,
    outgoing: message.sender_id === useSessionStore.getState().userId,
    status: message.is_read ? 'read' : 'sent',
  };
}

function mapMyProfile(profile: any): MyProfile {
  const primaryPhoto = (profile.photos as ApiPhoto[]).find((photo) => photo.is_primary) ?? profile.photos[0];
  return {
    fullName: profile.full_name,
    dateOfBirth: profile.date_of_birth ?? '',
    gender: profile.gender,
    height: formatHeight(profile.height_cm),
    location: [profile.location?.city, profile.location?.state].filter(Boolean).join(', '),
    education: profile.education?.highest_education ?? '',
    occupation: profile.occupation?.occupation ?? '',
    about: profile.about,
    motherTongue: profile.mother_tongue,
    religion: profile.religion?.religion ?? '',
    community: profile.religion?.community ?? '',
    maritalStatus: profile.marital_status,
    annualIncome: formatIncome(
      profile.show_income
        ? {
            min: profile.occupation?.annual_income_min ?? null,
            max: profile.occupation?.annual_income_max ?? null,
            currency: profile.occupation?.currency ?? 'INR',
          }
        : null
    ),
    photoUrl: primaryPhoto?.url ?? null,
    profileCompleteness: profile.completion_percentage,
  };
}

export function getRecommendations(): Promise<MatchProfile[]> {
  return apiClient.get('/discovery/recommended/', { params: { page_size: 50 } }).then((response) => response.data.data.map(mapProfile));
}

export function searchProfiles(filters: SearchFilters): Promise<MatchProfile[]> {
  const params: Record<string, string | number> = {
    min_age: filters.minAge,
    max_age: filters.maxAge,
    page_size: 50,
  };
  if (filters.query.trim()) params.query = filters.query.trim();
  if (filters.locations[0]) params.city = filters.locations[0];
  if (filters.religions[0]) params.religion = filters.religions[0];
  if (filters.educations[0]) params.education = filters.educations[0];
  if (filters.maritalStatuses[0]) params.marital_status = filters.maritalStatuses[0];
  const path = filters.recentlyJoinedOnly ? '/discovery/recently-joined/' : '/discovery/';
  return apiClient.get(path, { params }).then((response) => response.data.data.map(mapProfile));
}

export function getProfile(id: string): Promise<MatchProfile> {
  return apiClient.get(`/profiles/${id}/`).then((response) => mapProfile(response.data.data));
}

export function sendInterest(id: string): Promise<MatchProfile> {
  return apiClient.post('/interests/', { profile_id: id }).then(() => getProfile(id));
}

export function acceptInterest(id: string): Promise<MatchProfile> {
  return getProfile(id).then((profile) => {
    const interest = profile.interestStatus;
    if (interest !== 'received') throw new Error('This interest is no longer available to accept.');
    return apiClient.get(`/profiles/${id}/`).then((response) => {
      const interestId = response.data.data.interest_status?.id;
      if (!interestId) throw new Error('Interest not found.');
      return apiClient.patch(`/interests/${interestId}/`, { action: 'accept' }).then(() => getProfile(id));
    });
  });
}

export type ShortlistToggle = { profile_id: string; shortlisted: boolean; shortlist_id: string | null };

export function toggleShortlist(id: string): Promise<ShortlistToggle> {
  return apiClient
    .post('/shortlists/toggle/', { profile_id: id })
    .then((response) => response.data.data as ShortlistToggle);
}

export function getInterests(kind: 'received' | 'sent'): Promise<MatchProfile[]> {
  return apiClient.get(`/interests/${kind}/`, { params: { page_size: 50 } }).then((response) =>
    response.data.data.map((interest: ApiInterest) => ({
      ...mapProfile(interest.profile),
      interestStatus: mapInterestStatus({ id: interest.id, status: interest.status, direction: interest.direction }),
    }))
  );
}

export function getShortlisted(): Promise<MatchProfile[]> {
  return apiClient.get('/shortlists/', { params: { page_size: 50 } }).then((response) =>
    response.data.data.map((profile: ApiProfile) => ({ ...mapProfile(profile), shortlisted: true }))
  );
}

export function getConversations(): Promise<Conversation[]> {
  return apiClient.get('/conversations/', { params: { page_size: 50 } }).then((response) => response.data.data.map(mapConversation));
}

export function getMessages(conversationId: string): Promise<ChatMessage[]> {
  return apiClient
    .get(`/conversations/${conversationId}/messages/`, { params: { page_size: 50 } })
    .then((response) => response.data.data.map(mapMessage).reverse());
}

export function sendMessage(conversationId: string, text: string): Promise<ChatMessage> {
  return apiClient.post(`/conversations/${conversationId}/messages/`, { body: text }).then((response) => mapMessage(response.data.data));
}

export function getNotifications(): Promise<AppNotification[]> {
  return apiClient.get('/notifications/', { params: { page_size: 50 } }).then((response) =>
    response.data.data.map((notification: any) => ({
      id: notification.id,
      kind: (notification.category === 'interest_received'
        ? 'interest'
        : notification.category === 'interest_accepted'
          ? 'interest_accepted'
          : notification.category === 'message_received'
            ? 'message'
            : 'recommendation') as NotificationKind,
      title: notification.title,
      body: notification.body,
      createdAt: notification.created_at,
      read: notification.is_read,
    }))
  );
}

export function markAllNotificationsRead(): Promise<AppNotification[]> {
  return apiClient.get('/notifications/', { params: { page_size: 50, unread: 'true' } }).then((response) =>
    Promise.all(
      response.data.data.map((notification: { id: string }) => apiClient.patch(`/notifications/${notification.id}/read/`))
    ).then(() => getNotifications())
  );
}

export function getMyProfile(): Promise<MyProfile> {
  return apiClient.get('/profiles/me/').then((response) => mapMyProfile(response.data.data));
}

export function createMyProfile(input: { fullName: string; gender: string; profileFor: string }): Promise<void> {
  return apiClient
    .post('/profiles/', {
      full_name: input.fullName,
      gender: input.gender,
      profile_for: input.profileFor,
    })
    .then(() => undefined);
}

export function updateMyProfile(input: UpdateMyProfileInput): Promise<MyProfile> {
  const [city, ...stateParts] = input.location.split(',').map((part) => part.trim());
  const annualIncome = /^\d+$/.test(input.annualIncome.trim()) ? Number(input.annualIncome.trim()) : undefined;
  const payload: Record<string, unknown> = {
    full_name: input.fullName,
    date_of_birth: input.dateOfBirth,
    gender: input.gender.toLowerCase(),
    about: input.about,
    mother_tongue: input.motherTongue,
    marital_status: input.maritalStatus.toLowerCase().replace(/\s+/g, '_'),
    location: { city: city ?? '', state: stateParts.join(', ') },
    religion: { religion: input.religion, community: input.community },
    education: { highest_education: input.education },
    occupation: { occupation: input.occupation },
  };
  const heightCm = heightToCm(input.height);
  if (heightCm) payload.height_cm = heightCm;
  if (annualIncome !== undefined) {
    payload.occupation = { occupation: input.occupation, annual_income_max: annualIncome };
  }
  return apiClient.patch('/profiles/me/', payload).then((response) => mapMyProfile(response.data.data));
}

export function getMyPhotos(): Promise<ProfilePhoto[]> {
  return apiClient.get('/profiles/me/photos/').then((response) => response.data.data.map(mapPhoto));
}

function uploadPhoto(photo: ProfilePhoto): Promise<ProfilePhoto> {
  const form = new FormData();
  const filename = photo.uri.split('/').pop() ?? 'photo.jpg';
  const extension = filename.split('.').pop()?.toLowerCase();
  const mime = extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : 'image/jpeg';
  form.append('photo', { uri: photo.uri, name: filename, type: mime } as unknown as Blob);
  form.append('is_private', String(photo.isPrivate));
  // Uploads are slow (image processing + object storage); allow more than the default timeout.
  return apiClient
    .post('/profiles/me/photos/', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    })
    .then((response) => mapPhoto(response.data.data));
}

export async function saveMyPhotos(
  nextPhotos: ProfilePhoto[],
  currentPhotos: ProfilePhoto[]
): Promise<ProfilePhoto[]> {
  const currentIds = new Set(currentPhotos.map((photo) => photo.id));
  const nextIds = new Set(nextPhotos.map((photo) => photo.id));

  for (const photo of currentPhotos.filter((item) => !nextIds.has(item.id))) {
    await apiClient.delete(`/profiles/me/photos/${photo.id}/`);
  }

  let saved = currentPhotos.filter((photo) => nextIds.has(photo.id));
  for (const photo of nextPhotos) {
    if (!currentIds.has(photo.id)) {
      saved = [...saved, await uploadPhoto(photo)];
      continue;
    }
    const previous = currentPhotos.find((item) => item.id === photo.id);
    if (previous && (previous.isMain !== photo.isMain || previous.isPrivate !== photo.isPrivate)) {
      await apiClient.patch(`/profiles/me/photos/${photo.id}/`, {
        is_primary: photo.isMain,
        is_private: photo.isPrivate,
      });
      saved = saved.map((item) =>
        item.id === photo.id ? { ...item, isMain: photo.isMain, isPrivate: photo.isPrivate } : item
      );
    }
  }
  return saved;
}

export type SubscriptionPlan = {
  code: string;
  name: string;
  description: string;
  price_paise: number;
  price_inr: number;
  duration_days: number;
  features: string[];
  contact_unlocks: number;
};

export type ActiveSubscription = {
  status: string;
  started_at: string;
  expires_at: string;
  plan: SubscriptionPlan;
} | null;

export type PaymentRecord = {
  id: string;
  amount_paise: number;
  currency: string;
  status: string;
  provider: string;
  provider_order_id: string | null;
  created_at: string;
};

export function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  return apiClient.get('/subscriptions/plans/').then((response) => response.data.data);
}

export function getMySubscription(): Promise<ActiveSubscription> {
  return apiClient.get('/subscriptions/me/').then((response) => response.data.data);
}

export function getPaymentHistory(): Promise<PaymentRecord[]> {
  return apiClient
    .get('/payments/history/', { params: { page_size: 20 } })
    .then((response) => response.data.data);
}
