import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { clearTokens } from '@/services/storage/tokenStorage';

export type SessionStatus = 'none' | 'authenticated';

export type AuthenticatedProfile = {
  userId: string;
  profileComplete: boolean;
};

type SessionState = {
  /** `authenticated` is backed by a FastAPI user + JWT. */
  status: SessionStatus;
  mobileNumber: string | null;
  userId: string | null;
  profileComplete: boolean;
  signIn: (mobileNumber: string, profile: AuthenticatedProfile) => void;
  clearLocalSession: () => void;
  signOut: () => Promise<void>;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      status: 'none',
      mobileNumber: null,
      userId: null,
      profileComplete: false,
      signIn: (mobileNumber, profile) =>
        set({
          status: 'authenticated',
          mobileNumber,
          userId: profile.userId,
          profileComplete: profile.profileComplete,
        }),
      clearLocalSession: () => {
        void clearTokens();
        set({ status: 'none', mobileNumber: null, userId: null, profileComplete: false });
      },
      signOut: async () => {
        try {
          // Dynamic import avoids a client <-> store module cycle.
          const { logout } = await import('@/services/api/auth');
          await logout();
        } finally {
          await clearTokens();
          set({ status: 'none', mobileNumber: null, userId: null, profileComplete: false });
        }
      },
    }),
    {
      name: 'pellijodi-session',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function hasAppSession(status: SessionStatus): boolean {
  return status === 'authenticated';
}
