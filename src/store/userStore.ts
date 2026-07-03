import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@/utils/storage';
import { ThemeType, ThemeMode } from '@/constants/theme';

interface UserState {
  name: string;
  age: number | null;
  profileImage: string | null;
  hasOnboarded: boolean;
  theme: ThemeType;
  vibrationEnabled: boolean;
  _hasHydrated: boolean;
  setUser: (name: string, age: number, profileImage: string) => void;
  setOnboarded: (status: boolean) => void;
  setTheme: (theme: ThemeType) => void;
  setVibrationEnabled: (enabled: boolean) => void;
  setHasHydrated: (state: boolean) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      name: '',
      age: null,
      profileImage: null,
      hasOnboarded: false,
      theme: ThemeMode.LIGHT,
      vibrationEnabled: true,
      _hasHydrated: false,
      setUser: (name, age, profileImage) => set({ name, age, profileImage, hasOnboarded: true }),
      setOnboarded: (status) => set({ hasOnboarded: status }),
      setTheme: (theme) => set({ theme }),
      setVibrationEnabled: (enabled) => set({ vibrationEnabled: enabled }),
      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => zustandStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
