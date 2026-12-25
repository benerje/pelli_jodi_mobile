import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import {
  getBusiness,
  getBusinessProfiles,
  listBusinesses,
  type BusinessProfileFilters,
} from '@/services/api/businesses';

export function useBusinesses(params: { limit?: number; query?: string } = {}) {
  return useQuery({
    queryKey: ['businesses', 'directory', params],
    queryFn: () => listBusinesses(params),
  });
}

export function useBusinessProfilesInfinite(id: string, filters: Omit<BusinessProfileFilters, 'page' | 'page_size'>) {
  return useInfiniteQuery({
    queryKey: ['businesses', 'profiles', id, filters],
    queryFn: ({ pageParam }) => getBusinessProfiles(id, { ...filters, page: pageParam, page_size: 12 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.meta.page < lastPage.meta.total_pages ? lastPage.meta.page + 1 : undefined,
    enabled: id.length > 0,
  });
}


export function useBusiness(id: string) {
  return useQuery({
    queryKey: ['businesses', 'detail', id],
    queryFn: () => getBusiness(id),
    enabled: id.length > 0,
  });
}

