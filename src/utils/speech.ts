import * as Speech from 'expo-speech';

/**
 * Utility to convert text to speech using Expo Speech.
 *
 * @param text The string of text to be spoken.
 * @param options Optional overrides for pitch, rate, language, etc.
 */
export const speakText = (text: string, options?: Speech.SpeechOptions) => {
  // Stop any currently speaking text to ensure immediate feedback
  Speech.stop();

  Speech.speak(text, {
    language: 'en-US',
    pitch: 1.0, // 1.0 is normal pitch
    rate: 1.0, // 1.0 is normal speed
    ...options,
  });
};

/**
 * Stop any ongoing speech immediately.
 */
export const stopSpeaking = () => {
  Speech.stop();
};
