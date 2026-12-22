export interface SearchFilters {
  query: string;
  minAge: number;
  maxAge: number;
  locations: string[];
  religions: string[];
  educations: string[];
  maritalStatuses: string[];
  recentlyJoinedOnly: boolean;
}

export const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  minAge: 24,
  maxAge: 34,
  locations: [],
  religions: [],
  educations: [],
  maritalStatuses: [],
  recentlyJoinedOnly: false,
};
