import * as Speech from 'expo-speech';

import { useUserStore } from '@/store/userStore';
import { translateText } from '@/utils/i18n';

export type LocalizedText = { en: string; bn?: string };

/**
 * Utility to convert text to speech using Expo Speech.
 *
 * @param text The string of text to be spoken, or a LocalizedText object containing both languages.
 * @param options Optional overrides for pitch, rate, language, etc.
 */
export const speakText = (
  text: string | LocalizedText,
  options?: Speech.SpeechOptions,
): Promise<void> => {
  return new Promise((resolve) => {
    // Stop any currently speaking text to ensure immediate feedback
    Speech.stop();

    const motherTongue = useUserStore.getState().motherTongue;

    let translatedText: string;
    if (typeof text === 'string') {
      translatedText = translateText(text, motherTongue);
    } else {
      translatedText = motherTongue === 'bn' && text.bn ? text.bn : text.en;
    }

    const speechLanguage = motherTongue === 'bn' ? 'bn-IN' : 'en-US';

    Speech.speak(translatedText, {
      language: speechLanguage,
      pitch: 1.0, // 1.0 is normal pitch
      rate: 1.0, // 1.0 is normal speed
      ...options,
      onDone: () => {
        if (options?.onDone) options.onDone();
        resolve();
      },
      onStopped: () => {
        if (options?.onStopped) options.onStopped();
        resolve();
      },
      onError: (error) => {
        if (options?.onError) options.onError(error);
        resolve(); // Resolve anyway so dependent logic isn't permanently blocked
      },
    });
  });
};

/**
 * Stop any ongoing speech immediately.
 */
export const stopSpeaking = () => {
  Speech.stop();
};
