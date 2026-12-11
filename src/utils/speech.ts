import * as Speech from 'expo-speech';

import { useSettingsStore } from '@/store/settingsStore';
import { useUserStore } from '@/store/userStore';
import { translateText } from '@/utils/i18n';

export type LocalizedText = { en: string; bn?: string };

const CHUNK_PAUSE_MS = 220;

let activeSpeechCount = 0;
let currentSpeechSession = 0;
let pendingPauseTimer: ReturnType<typeof setTimeout> | null = null;

function clearPendingPauseTimer() {
  if (pendingPauseTimer) {
    clearTimeout(pendingPauseTimer);
    pendingPauseTimer = null;
  }
}

/**
 * Returns whether speech synthesis (TTS) is currently active.
 * Used by sound effect managers to duck SFX when dialogue/voiceover is speaking.
 */
export const isSpeechActive = (): boolean => activeSpeechCount > 0;

/**
 * Utility to convert text to speech using Expo Speech.
 * Supports `||` separators inside strings to insert a clean program-controlled breath pause
 * between tutor instructions and target alphabets across Android/iOS TTS engines.
 *
 * @param text The string of text to be spoken, or a LocalizedText object containing both languages.
 * @param options Optional overrides for pitch, rate, language, volume, etc.
 */
export const speakText = (
  text: string | LocalizedText,
  options?: Speech.SpeechOptions,
): Promise<void> => {
  return new Promise((resolve) => {
    currentSpeechSession++;
    const sessionId = currentSpeechSession;
    clearPendingPauseTimer();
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
    const chunks = translatedText
      .split('||')
      .map((part) => part.trim())
      .filter((part) => part.length > 0);

    if (chunks.length === 0) {
      resolve();
      return;
    }

    activeSpeechCount++;
    let settled = false;

    const finishSession = (triggerDoneCallback: boolean, errorArg?: Error) => {
      if (settled) return;
      settled = true;
      activeSpeechCount = Math.max(0, activeSpeechCount - 1);
      if (triggerDoneCallback && options?.onDone) {
        (options.onDone as () => void)();
      } else if (errorArg && options?.onError) {
        (options.onError as (err: Error) => void)(errorArg);
      }
      resolve();
    };

    const speakChunk = (chunkIndex: number) => {
      if (sessionId !== currentSpeechSession) {
        if (!settled) {
          settled = true;
          activeSpeechCount = Math.max(0, activeSpeechCount - 1);
          if (options?.onStopped) (options.onStopped as () => void)();
          resolve();
        }
        return;
      }

      const isLastChunk = chunkIndex >= chunks.length - 1;

      Speech.speak(chunks[chunkIndex], {
        pitch: 1.0,
        rate: 1.0,
        volume: options?.volume ?? Math.max(0.0, Math.min(1.0, voiceVolume)),
        ...options,
        language: speechLanguage,
        onDone: () => {
          if (sessionId !== currentSpeechSession) {
            finishSession(false);
            return;
          }
          if (isLastChunk) {
            finishSession(true);
            return;
          }
          clearPendingPauseTimer();
          pendingPauseTimer = setTimeout(() => {
            pendingPauseTimer = null;
            speakChunk(chunkIndex + 1);
          }, CHUNK_PAUSE_MS);
        },
        onStopped: () => {
          if (!settled) {
            settled = true;
            activeSpeechCount = Math.max(0, activeSpeechCount - 1);
            if (options?.onStopped) (options.onStopped as () => void)();
            resolve();
          }
        },
        onError: (error) => {
          finishSession(false, error);
        },
      });
    };

    speakChunk(0);
  });
};

/**
 * Stop any ongoing speech (and pending multi-chunk pauses) immediately.
 */
export const stopSpeaking = () => {
  currentSpeechSession++;
  clearPendingPauseTimer();
  activeSpeechCount = 0;
  Speech.stop();
};
