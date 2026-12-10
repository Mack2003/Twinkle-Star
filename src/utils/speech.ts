import * as Speech from 'expo-speech';

import { useSettingsStore } from '@/store/settingsStore';
import { useUserStore } from '@/store/userStore';
import { translateText } from '@/utils/i18n';

export type LocalizedText = { en: string; bn?: string };

let activeSpeechCount = 0;

/**
 * Returns whether speech synthesis (TTS) is currently active.
 * Used by sound effect managers to duck SFX when dialogue/voiceover is speaking.
 */
export const isSpeechActive = (): boolean => activeSpeechCount > 0;

/**
 * Utility to convert text to speech using Expo Speech.
 *
 * @param text The string of text to be spoken, or a LocalizedText object containing both languages.
 * @param options Optional overrides for pitch, rate, language, volume, etc.
 */
export const speakText = (
  text: string | LocalizedText,
  options?: Speech.SpeechOptions,
): Promise<void> => {
  return new Promise((resolve) => {
    // Stop any currently speaking text to ensure immediate feedback
    Speech.stop();

    const motherTongue = useUserStore.getState().motherTongue;
    const { voiceVolume = 1.0 } = useSettingsStore.getState();

    let translatedText: string;
    if (typeof text === 'string') {
      translatedText = translateText(text, motherTongue);
    } else {
      translatedText = motherTongue === 'bn' && text.bn ? text.bn : text.en;
    }

    const speechLanguage = options?.language ?? (motherTongue === 'bn' ? 'bn-IN' : 'en-US');

    activeSpeechCount++;

    const cleanup = () => {
      activeSpeechCount = Math.max(0, activeSpeechCount - 1);
    };

    Speech.speak(translatedText, {
      pitch: 1.0, // 1.0 is normal pitch
      rate: 1.0, // 1.0 is normal speed
      volume: options?.volume ?? Math.max(0.0, Math.min(1.0, voiceVolume)),
      ...options,
      language: speechLanguage,
      onDone: () => {
        cleanup();
        if (options?.onDone) (options.onDone as any)();
        resolve();
      },
      onStopped: () => {
        cleanup();
        if (options?.onStopped) (options.onStopped as any)();
        resolve();
      },
      onError: (error) => {
        cleanup();
        if (options?.onError) (options.onError as any)(error);
        resolve(); // Resolve anyway so dependent logic isn't permanently blocked
      },
    });
  });
};

/**
 * Stop any ongoing speech immediately.
 */
export const stopSpeaking = () => {
  activeSpeechCount = 0;
  Speech.stop();
};
