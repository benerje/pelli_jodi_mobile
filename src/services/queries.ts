import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as endpoints from '@/services/api/endpoints';
import type { ProfilePhoto, UpdateMyProfileInput } from '@/types/account';
import type { SearchFilters } from '@/types/filters';
import type { MatchProfile } from '@/types/profile';

const PROFILE_KEY = ['profiles'] as const;

export function useRecommendations() {
  return useQuery({ queryKey: [...PROFILE_KEY, 'recommendations'], queryFn: endpoints.getRecommendations });
}

export function useProfileSearch(filters: SearchFilters) {
  return useQuery({ queryKey: [...PROFILE_KEY, 'search', filters], queryFn: () => endpoints.searchProfiles(filters) });
}

export function useProfile(id: string) {
  return useQuery({ queryKey: [...PROFILE_KEY, 'detail', id], queryFn: () => endpoints.getProfile(id), enabled: id.length > 0 });
}

export function useInterests(kind: 'received' | 'sent') {
  return useQuery({ queryKey: ['interests', kind], queryFn: () => endpoints.getInterests(kind) });
}

export function useShortlisted() {
  return useQuery({ queryKey: ['shortlist'], queryFn: endpoints.getShortlisted });
}

function useProfileMutation(mutationFn: (id: string) => Promise<MatchProfile>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      queryClient.invalidateQueries({ queryKey: ['interests'] });
      queryClient.invalidateQueries({ queryKey: ['shortlist'] });
    },
  });
}

export function useSendInterest() {
  return useProfileMutation(endpoints.sendInterest);
}

export function useAcceptInterest() {
  return useProfileMutation(endpoints.acceptInterest);
}

export function useToggleShortlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: endpoints.toggleShortlist,
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: PROFILE_KEY });
      const flip = <T extends MatchProfile | undefined>(profile: T): T =>
        profile && !Array.isArray(profile) && profile.id === id
          ? ({ ...profile, shortlisted: !profile.shortlisted } as T)
          : profile;
      queryClient.setQueriesData<MatchProfile[]>({ queryKey: PROFILE_KEY }, (old) =>
        Array.isArray(old) ? old.map((profile) => (profile.id === id ? { ...profile, shortlisted: !profile.shortlisted } : profile)) : old
      );
      queryClient.setQueryData<MatchProfile[]>(['shortlist'], (old) =>
        old ? old.map((profile) => (profile.id === id ? { ...profile, shortlisted: !profile.shortlisted } : profile)) : old
      );
      queryClient.setQueriesData<MatchProfile>({ queryKey: [...PROFILE_KEY, 'detail'] }, flip);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      queryClient.invalidateQueries({ queryKey: ['interests'] });
      queryClient.invalidateQueries({ queryKey: ['shortlist'] });
    },
  });
}

export function useConversations() {
  return useQuery({ queryKey: ['conversations'], queryFn: endpoints.getConversations });
}

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => endpoints.getMessages(conversationId),
    enabled: conversationId.length > 0,
  });
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => endpoints.sendMessage(conversationId, text),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useNotifications() {
  return useQuery({ queryKey: ['notifications'], queryFn: endpoints.getNotifications });
}

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: endpoints.markAllNotificationsRead,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMyProfile() {
  return useQuery({ queryKey: ['my-profile'], queryFn: endpoints.getMyProfile });
}

export function useCreateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { fullName: string; gender: string; profileFor: string }) => endpoints.createMyProfile(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-profile'] }),
  });
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateMyProfileInput) => endpoints.updateMyProfile(input),
    onSuccess: (profile) => queryClient.setQueryData(['my-profile'], profile),
  });
}

export function useMyPhotos() {
  return useQuery({ queryKey: ['my-photos'], queryFn: endpoints.getMyPhotos });
}

export function useSaveMyPhotos() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (photos: ProfilePhoto[]) =>
      endpoints.saveMyPhotos(photos, queryClient.getQueryData<ProfilePhoto[]>(['my-photos']) ?? []),
    onSuccess: (photos) => queryClient.setQueryData(['my-photos'], photos),
  });
}

export function useSubscriptionPlans() {
  return useQuery({ queryKey: ['subscription', 'plans'], queryFn: endpoints.getSubscriptionPlans });
}

export function useMySubscription() {
  return useQuery({ queryKey: ['subscription', 'me'], queryFn: endpoints.getMySubscription });
}

export function usePaymentHistory() {
  return useQuery({ queryKey: ['subscription', 'payments'], queryFn: endpoints.getPaymentHistory });
}
