import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import {
  changePartnerPassword,
  changePartnerPlan,
  getPartnerBusiness,
  getPartnerDashboard,
  getPartnerPlans,
  getPartnerProfile,
  getPartnerSettings,
  listPartnerInterests,
  listPartnerProfiles,
  loginPartner,
  logoutPartner,
  logoutPartnerAll,
  registerPartner,
  removePartnerLogo,
  respondPartnerInterest,
  updatePartnerBusiness,
  updatePartnerSettings,
  uploadPartnerLogo,
  type PartnerAccount,
  type PartnerProfileFilters,
  type UploadAsset,
} from '@/services/api/partner';
import { clearPartnerSession } from '@/services/api/partnerClient';
import { getPartnerRefreshToken, savePartnerTokens } from '@/services/storage/partnerTokenStorage';
import { usePartnerStore } from '@/store/partnerStore';

export const partnerKeys = {
  all: ['partner'] as const,
  dashboard: ['partner', 'dashboard'] as const,
  plans: ['partner', 'plans'] as const,
  profiles: ['partner', 'profiles'] as const,
  profile: (id: string) => ['partner', 'profile', id] as const,
  interests: ['partner', 'interests'] as const,
  activity: ['partner', 'activity'] as const,
  business: ['partner', 'business'] as const,
  settings: ['partner', 'settings'] as const,
};

/** Refreshes every partner-backed screen after a profile, business or plan change. */
export async function invalidatePartnerQueries(queryClient: QueryClient, profileId?: string): Promise<void> {
  const tasks = [
    queryClient.invalidateQueries({ queryKey: ['partner', 'profiles'] }),
    queryClient.invalidateQueries({ queryKey: ['partner', 'dashboard'] }),
    queryClient.invalidateQueries({ queryKey: ['partner', 'plans'] }),
    queryClient.invalidateQueries({ queryKey: ['partner', 'activity'] }),
    queryClient.invalidateQueries({ queryKey: ['partner', 'interests'] }),
    queryClient.invalidateQueries({ queryKey: ['partner', 'business'] }),
    queryClient.invalidateQueries({ queryKey: ['partner', 'settings'] }),
    queryClient.invalidateQueries({ queryKey: ['businesses'] }),
  ];
  if (profileId) {
    tasks.push(queryClient.invalidateQueries({ queryKey: ['partner', 'profile', profileId] }));
  }
  await Promise.all(tasks);
}

export function usePartnerLogin() {
  const setPartner = usePartnerStore((state) => state.setPartner);
  return useMutation({
    mutationFn: ({ identifier, password, rememberMe }: { identifier: string; password: string; rememberMe: boolean }) =>
      loginPartner(identifier, password, rememberMe),
    onSuccess: async (result) => {
      await savePartnerTokens({ access: result.access, refresh: result.refresh });
      setPartner(result.partner);
    },
  });
}

export function usePartnerRegister() {
  const setPartner = usePartnerStore((state) => state.setPartner);
  return useMutation({
    mutationFn: (payload: Parameters<typeof registerPartner>[0]) => registerPartner(payload),
    onSuccess: async (result) => {
      await savePartnerTokens({ access: result.access, refresh: result.refresh });
      setPartner(result.partner);
    },
  });
}

export function usePartnerLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const refresh = await getPartnerRefreshToken();
      if (refresh) {
        try {
          await logoutPartner(refresh);
        } catch {
          // Local sign-out still proceeds when the server is unreachable or the token is already revoked.
        }
      }
      await clearPartnerSession();
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: partnerKeys.all });
    },
  });
}

export function useLogoutPartnerAll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      try {
        await logoutPartnerAll();
      } finally {
        await clearPartnerSession();
      }
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: partnerKeys.all });
    },
  });
}

export function usePartnerDashboard() {
  return useQuery({ queryKey: partnerKeys.dashboard, queryFn: getPartnerDashboard });
}

export function usePartnerPlans() {
  return useQuery({ queryKey: partnerKeys.plans, queryFn: getPartnerPlans });
}

export function useChangePartnerPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (planCode: string) => changePartnerPlan(planCode),
    onSuccess: async (payload) => {
      if (payload.current?.plan) {
        usePartnerStore.getState().updatePartner({ subscription: payload.current });
      }
      await invalidatePartnerQueries(queryClient);
    },
  });
}

export function usePartnerProfiles(filters: PartnerProfileFilters) {
  return useQuery({
    queryKey: [...partnerKeys.profiles, filters],
    queryFn: () => listPartnerProfiles(filters),
    placeholderData: (previous) => previous,
  });
}

export function usePartnerProfile(id: string) {
  return useQuery({
    queryKey: partnerKeys.profile(id),
    queryFn: () => getPartnerProfile(id),
    enabled: id.length > 0,
    staleTime: 0,
  });
}

export function usePartnerInterests(status: string, page: number) {
  return useQuery({
    queryKey: [...partnerKeys.interests, status, page],
    queryFn: () => listPartnerInterests({ status: status || undefined, page, page_size: 10 }),
    placeholderData: (previous) => previous,
  });
}

export function useRespondPartnerInterest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ interestId, action }: { interestId: string; action: 'accept' | 'decline' }) =>
      respondPartnerInterest(interestId, action),
    onSuccess: () => invalidatePartnerQueries(queryClient),
  });
}

export function usePartnerBusiness() {
  return useQuery({ queryKey: partnerKeys.business, queryFn: getPartnerBusiness });
}

export function usePartnerSettings() {
  return useQuery({ queryKey: partnerKeys.settings, queryFn: getPartnerSettings });
}

function syncPartnerAccount(account: PartnerAccount): void {
  usePartnerStore.getState().setPartner(account);
}

export function useUpdatePartnerBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<PartnerAccount>) => updatePartnerBusiness(payload),
    onSuccess: async (account) => {
      syncPartnerAccount(account);
      queryClient.setQueryData(partnerKeys.business, account);
      queryClient.setQueryData(partnerKeys.settings, account);
      await invalidatePartnerQueries(queryClient);
    },
  });
}

export function useUploadPartnerLogo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (asset: UploadAsset) => uploadPartnerLogo(asset),
    onSuccess: async (account) => {
      syncPartnerAccount(account);
      queryClient.setQueryData(partnerKeys.business, account);
      await invalidatePartnerQueries(queryClient);
    },
  });
}

export function useRemovePartnerLogo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removePartnerLogo,
    onSuccess: async (account) => {
      syncPartnerAccount(account);
      queryClient.setQueryData(partnerKeys.business, account);
      await invalidatePartnerQueries(queryClient);
    },
  });
}

export function useUpdatePartnerSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { owner_name?: string; email?: string; mobile?: string }) =>
      updatePartnerSettings(payload),
    onSuccess: async (account) => {
      syncPartnerAccount(account);
      queryClient.setQueryData(partnerKeys.settings, account);
      await invalidatePartnerQueries(queryClient);
    },
  });
}

export function useChangePartnerPassword() {
  return useMutation({
    mutationFn: (payload: { current_password: string; new_password: string; confirm_password: string }) =>
      changePartnerPassword(payload),
  });
}
