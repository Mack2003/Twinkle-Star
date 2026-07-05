import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@/utils/storage';

interface UserState {
  name: string;
  age: number | null;
  profileImage: string | null;
  hasOnboarded: boolean;
  _hasHydrated: boolean; // Ram only
  setUser: (name: string, age: number, profileImage: string) => void;
  setOnboarded: (status: boolean) => void;
  setHasHydrated: (state: boolean) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      name: '',
      age: null,
      profileImage: null,
      hasOnboarded: false,
      _hasHydrated: false,
      setUser: (name, age, profileImage) => set({ name, age, profileImage, hasOnboarded: true }),
      setOnboarded: (status) => set({ hasOnboarded: status }),
      setHasHydrated: (state) => set({ _hasHydrated: state }),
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
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
