import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { ThemeType, ThemeMode } from '@/constants/theme';
import { zustandStorage } from '@/utils/storage';

interface SettingsState {
  // Persisted settings
  theme: ThemeType;
  vibrationEnabled: boolean;
  soundEnabled: boolean;
  sfxVolume: number;
  voiceVolume: number;

  // Transient state (Plain RAM - won't be saved to storage)
  isMusicPlaying: boolean;

  // Actions
  setTheme: (theme: ThemeType) => void;
  setVibrationEnabled: (enabled: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSfxVolume: (volume: number) => void;
  setVoiceVolume: (volume: number) => void;
  setMusicPlaying: (playing: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: ThemeMode.LIGHT,
      vibrationEnabled: true,
      soundEnabled: true,
      sfxVolume: 0.8,
      voiceVolume: 1.0,
      isMusicPlaying: true,

      setTheme: (theme) => set({ theme }),
      setVibrationEnabled: (enabled) => set({ vibrationEnabled: enabled }),
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
      setSfxVolume: (sfxVolume) => set({ sfxVolume }),
      setVoiceVolume: (voiceVolume) => set({ voiceVolume }),
      setMusicPlaying: (playing) => set({ isMusicPlaying: playing }),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => zustandStorage),
      // Partialize explicitly selects which parts of state are saved to storage.
      // Anything omitted stays purely in plain RAM and resets on app restart.
      partialize: (state) => ({
        theme: state.theme,
        vibrationEnabled: state.vibrationEnabled,
        soundEnabled: state.soundEnabled,
        sfxVolume: state.sfxVolume,
        voiceVolume: state.voiceVolume,
      }),
    },
  ),
);
