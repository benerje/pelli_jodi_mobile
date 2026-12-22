import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type SessionStatus = 'none' | 'preview';

type SessionState = {
  /**
   * Local demo session, signed in with the demo OTP. It is not backed by a server account or JWT;
   * a real authenticated status replaces it once the accounts API is connected.
   */
  status: SessionStatus;
  /** The mobile number used as the account identifier for the demo session. */
  mobileNumber: string | null;
  signIn: (mobileNumber: string) => void;
  enterPreview: () => void;
  signOut: () => void;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      status: 'none',
      mobileNumber: null,
      signIn: (mobileNumber) => set({ status: 'preview', mobileNumber }),
      enterPreview: () => set({ status: 'preview' }),
      signOut: () => set({ status: 'none', mobileNumber: null }),
    }),
    {
      name: 'pellijodi-session',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
