import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { ThemeType, ThemeMode } from '@/constants/theme';
import { zustandStorage } from '@/utils/storage';

export type LearningLanguage = 'english' | 'bengali';

interface SettingsState {
  // Persisted settings
  theme: ThemeType;
  learningLanguage: LearningLanguage;
  vibrationEnabled: boolean;
  soundEnabled: boolean;
  sfxVolume: number;
  voiceVolume: number;
  musicEnabled: boolean;
  musicVolume: number;

  // Transient state (Plain RAM - won't be saved to storage)
  isMusicPlaying: boolean;

  // Actions
  setTheme: (theme: ThemeType) => void;
  setLearningLanguage: (learningLanguage: LearningLanguage) => void;
  setVibrationEnabled: (enabled: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSfxVolume: (volume: number) => void;
  setVoiceVolume: (volume: number) => void;
  setMusicEnabled: (enabled: boolean) => void;
  setMusicVolume: (volume: number) => void;
  setMusicPlaying: (playing: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: ThemeMode.LIGHT,
      learningLanguage: 'english',
      vibrationEnabled: true,
      soundEnabled: true,
      sfxVolume: 0.8,
      voiceVolume: 1.0,
      musicEnabled: true,
      musicVolume: 0.4,
      isMusicPlaying: true,

      setTheme: (theme) => set({ theme }),
      setLearningLanguage: (learningLanguage) => set({ learningLanguage }),
      setVibrationEnabled: (enabled) => set({ vibrationEnabled: enabled }),
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
      setSfxVolume: (sfxVolume) => set({ sfxVolume }),
      setVoiceVolume: (voiceVolume) => set({ voiceVolume }),
      setMusicEnabled: (enabled) => set({ musicEnabled: enabled }),
      setMusicVolume: (volume) => set({ musicVolume: Math.max(0, Math.min(1, volume)) }),
      setMusicPlaying: (playing) => set({ isMusicPlaying: playing }),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => zustandStorage),
      // Partialize explicitly selects which parts of state are saved to storage.
      // Anything omitted stays purely in plain RAM and resets on app restart.
      partialize: (state) => ({
        theme: state.theme,
        learningLanguage: state.learningLanguage,
        vibrationEnabled: state.vibrationEnabled,
        soundEnabled: state.soundEnabled,
        sfxVolume: state.sfxVolume,
        voiceVolume: state.voiceVolume,
        musicEnabled: state.musicEnabled,
        musicVolume: state.musicVolume,
      }),
    },
  ),
);
