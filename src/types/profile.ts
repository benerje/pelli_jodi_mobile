export type InterestStatus = 'none' | 'sent' | 'received' | 'connected';

export interface MatchProfile {
  id: string;
  name: string;
  age: number;
  /** Display-ready height, for example 5'6". */
  height: string;
  location: string;
  education: string;
  occupation: string;
  introduction: string;
  photoUrl: string | null;
  photos: string[];
  /** True only when the profile has genuinely completed verification. */
  verified: boolean;
  /** Private photographs require an approved access request. */
  photosPrivate: boolean;
  religion: string;
  community: string;
  motherTongue: string;
  maritalStatus: string;
  annualIncome: string;
  interestStatus: InterestStatus;
  shortlisted: boolean;
  business?: { id: string; name: string; logoUrl: string | null; verified: boolean } | null;
}
