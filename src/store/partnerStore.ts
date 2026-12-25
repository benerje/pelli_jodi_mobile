import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { PartnerAccount } from '@/services/api/partner';

export type PartnerStatus = 'authenticated' | 'unauthenticated';

type PartnerSessionState = {
  status: PartnerStatus;
  partner: PartnerAccount | null;
  setPartner: (partner: PartnerAccount) => void;
  updatePartner: (patch: Partial<PartnerAccount>) => void;
  clearPartner: () => void;
};

/** Separate from the member `sessionStore`: partner state never affects member auth (or vice versa). */
export const usePartnerStore = create<PartnerSessionState>()(
  persist(
    (set) => ({
      status: 'unauthenticated',
      partner: null,
      setPartner: (partner) => set({ status: 'authenticated', partner }),
      updatePartner: (patch) =>
        set((state) => ({ partner: state.partner ? { ...state.partner, ...patch } : state.partner })),
      clearPartner: () => set({ status: 'unauthenticated', partner: null }),
    }),
    {
      name: 'pellijodi-partner-session',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function hasPartnerSession(status: PartnerStatus): boolean {
  return status === 'authenticated';
}
