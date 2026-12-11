import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { zustandStorage } from '@/utils/storage';

export type MotherTongue = 'en' | 'bn';

export const DEFAULT_MOTHER_TONGUE: MotherTongue = 'bn';
/**
 * Feature toggle for mother-tongue selection UI (Onboarding & Settings).
 * Keep false for now so all users default dynamically to Bengali ('bn') while preserving
 * the dual-language architecture for future English selection re-enablement.
 */
export const MOTHER_TONGUE_SELECTION_ENABLED: boolean = false;

interface UserState {
  name: string;
  age: number | null;
  profileImage: string | null;
  hasOnboarded: boolean;
  motherTongue: MotherTongue;
  hasLanguageSet: boolean;
  _hasHydrated: boolean; // Ram only
  setUser: (name: string, age: number | null, profileImage: string) => void;
  setProfileImage: (profileImage: string | null) => void;
  setOnboarded: (status: boolean) => void;
  setHasHydrated: (state: boolean) => void;
  setMotherTongue: (lang: MotherTongue) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      name: '',
      age: null,
      profileImage: null,
      hasOnboarded: false,
      motherTongue: DEFAULT_MOTHER_TONGUE,
      hasLanguageSet: !MOTHER_TONGUE_SELECTION_ENABLED,
      _hasHydrated: false,
      setUser: (name, age, profileImage) => set({ name, age, profileImage, hasOnboarded: true }),
      setProfileImage: (profileImage) => set({ profileImage }),
      setOnboarded: (status) => set({ hasOnboarded: status }),
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      setMotherTongue: (lang) => set({ motherTongue: lang, hasLanguageSet: true }),
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => zustandStorage),
      // Only persist user data; leave transient state like _hasHydrated in plain RAM
      partialize: (state) => ({
        name: state.name,
        age: state.age,
        profileImage: state.profileImage,
        hasOnboarded: state.hasOnboarded,
        motherTongue: state.motherTongue,
        hasLanguageSet: state.hasLanguageSet,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (!MOTHER_TONGUE_SELECTION_ENABLED) {
          state.setMotherTongue(DEFAULT_MOTHER_TONGUE);
        }
        state.setHasHydrated(true);
      },
    },
  ),
);
