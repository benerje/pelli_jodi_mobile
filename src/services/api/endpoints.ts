import { mockConversations, mockMessages, mockMyPhotos, mockMyProfile, mockNotifications, mockProfiles } from '@/services/mock/data';
import { USE_MOCK_DATA } from '@/services/config';
import type { MyProfile, ProfilePhoto, UpdateMyProfileInput } from '@/types/account';
import type { ChatMessage, Conversation } from '@/types/chat';
import type { SearchFilters } from '@/types/filters';
import type { AppNotification } from '@/types/notification';
import type { MatchProfile } from '@/types/profile';

/**
 * Data access boundary for every screen. Today these functions serve the local preview dataset;
 * when the Django API is connected, their bodies switch to `apiClient` calls and the UI stays
 * unchanged. No screen reads the mock files or Axios directly.
 */

const PREVIEW_DELAY_MS = 250;

// In-memory preview state so interests, shortlists and messages behave consistently within a run.
const profiles = mockProfiles.map((profile) => ({ ...profile }));
const conversations = mockConversations.map((conversation) => ({ ...conversation }));
const messages = mockMessages.map((message) => ({ ...message }));
const notifications = mockNotifications.map((notification) => ({ ...notification }));
let myProfile: MyProfile = { ...mockMyProfile };
let myPhotos: ProfilePhoto[] = mockMyPhotos.map((photo) => ({ ...photo }));

function respond<T>(value: T): Promise<T> {
  if (!USE_MOCK_DATA) {
    // Real HTTP calls are implemented alongside the Django API, not before it exists.
    throw new Error('PelliJodi API is not configured. Set EXPO_PUBLIC_API_URL or use preview mode.');
  }
  return new Promise((resolve) => setTimeout(() => resolve(value), PREVIEW_DELAY_MS));
}

function requireProfile(id: string): MatchProfile {
  const profile = profiles.find((item) => item.id === id);
  if (!profile) {
    throw new Error('Profile not found');
  }
  return profile;
}

export function getRecommendations(): Promise<MatchProfile[]> {
  return respond(profiles.map((profile) => ({ ...profile })));
}

export function searchProfiles(filters: SearchFilters): Promise<MatchProfile[]> {
  const query = filters.query.trim().toLowerCase();

  const results = profiles.filter((profile) => {
    if (profile.age < filters.minAge || profile.age > filters.maxAge) return false;
    if (filters.locations.length > 0 && !filters.locations.some((location) => profile.location.includes(location))) return false;
    if (filters.religions.length > 0 && !filters.religions.includes(profile.religion)) return false;
    if (filters.educations.length > 0 && !filters.educations.some((education) => profile.education.includes(education))) return false;
    if (filters.maritalStatuses.length > 0 && !filters.maritalStatuses.includes(profile.maritalStatus)) return false;
    if (!query) return true;
    return [profile.name, profile.location, profile.education, profile.occupation, profile.community]
      .join(' ')
      .toLowerCase()
      .includes(query);
  });

  return respond(results.map((profile) => ({ ...profile })));
}

export function getProfile(id: string): Promise<MatchProfile> {
  return respond({ ...requireProfile(id) });
}

export function sendInterest(id: string): Promise<MatchProfile> {
  const profile = requireProfile(id);
  profile.interestStatus = 'sent';
  return respond({ ...profile });
}

export function acceptInterest(id: string): Promise<MatchProfile> {
  const profile = requireProfile(id);
  profile.interestStatus = 'connected';
  return respond({ ...profile });
}

export function toggleShortlist(id: string): Promise<MatchProfile> {
  const profile = requireProfile(id);
  profile.shortlisted = !profile.shortlisted;
  return respond({ ...profile });
}

export function getInterests(kind: 'received' | 'sent'): Promise<MatchProfile[]> {
  const results = profiles.filter((profile) =>
    kind === 'received' ? profile.interestStatus === 'received' || profile.interestStatus === 'connected' : profile.interestStatus === 'sent'
  );
  return respond(results.map((profile) => ({ ...profile })));
}

export function getShortlisted(): Promise<MatchProfile[]> {
  return respond(profiles.filter((profile) => profile.shortlisted).map((profile) => ({ ...profile })));
}

export function getConversations(): Promise<Conversation[]> {
  return respond(conversations.map((conversation) => ({ ...conversation })));
}

export function getMessages(conversationId: string): Promise<ChatMessage[]> {
  return respond(messages.filter((message) => message.conversationId === conversationId).map((message) => ({ ...message })));
}

export function sendMessage(conversationId: string, text: string): Promise<ChatMessage> {
  const message: ChatMessage = {
    id: `local-${Date.now()}`,
    conversationId,
    text,
    sentAt: new Date().toISOString(),
    outgoing: true,
    status: 'sent',
  };
  messages.push(message);

  const conversation = conversations.find((item) => item.id === conversationId);
  if (conversation) {
    conversation.lastMessage = text;
    conversation.lastMessageAt = message.sentAt;
  }

  return respond({ ...message });
}

export function getNotifications(): Promise<AppNotification[]> {
  return respond(notifications.map((notification) => ({ ...notification })));
}

export function markAllNotificationsRead(): Promise<AppNotification[]> {
  notifications.forEach((notification) => {
    notification.read = true;
  });
  return respond(notifications.map((notification) => ({ ...notification })));
}

export function getMyProfile(): Promise<MyProfile> {
  return respond({ ...myProfile });
}

export function updateMyProfile(input: UpdateMyProfileInput): Promise<MyProfile> {
  myProfile = { ...myProfile, ...input };
  return respond({ ...myProfile });
}

export function getMyPhotos(): Promise<ProfilePhoto[]> {
  return respond(myPhotos.map((photo) => ({ ...photo })));
}

export function saveMyPhotos(photos: ProfilePhoto[]): Promise<ProfilePhoto[]> {
  myPhotos = photos.map((photo) => ({ ...photo }));
  return respond(myPhotos.map((photo) => ({ ...photo })));
}
