export interface MyProfile {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  height: string;
  location: string;
  education: string;
  occupation: string;
  about: string;
  motherTongue: string;
  religion: string;
  community: string;
  maritalStatus: string;
  annualIncome: string;
  photoUrl: string | null;
  profileCompleteness: number;
}

export interface ProfilePhoto {
  id: string;
  uri: string;
  isMain: boolean;
  isPrivate: boolean;
}

export type UpdateMyProfileInput = Omit<MyProfile, 'photoUrl' | 'profileCompleteness'>;
