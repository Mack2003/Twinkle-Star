interface ExpoSpeechRecognitionModuleType {
  requestPermissionsAsync(): Promise<{ granted: boolean }>;
  start(options: Record<string, unknown>): void;
  stop(): void;
  abort(): void;
  addListener(eventName: string, listener: (...args: any[]) => void): { remove: () => void };
}

let ExpoSpeechRecognitionModule: ExpoSpeechRecognitionModuleType | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  ExpoSpeechRecognitionModule = require('expo-speech-recognition').ExpoSpeechRecognitionModule;
} catch {
  // Native module ExpoSpeechRecognition is not compiled into standard Expo Go.
  // It is available in custom development builds (npx expo run:android / eas build).
  ExpoSpeechRecognitionModule = null;
}

/**
 * Returns whether native speech recognition is available in the current runtime environment.
 * In Expo Go, this returns false because the native module is not linked in Expo Go.
 * In a development build (expo run:android / expo run:ios), this returns true.
 */
export function isSpeechRecognitionSupported(): boolean {
  return ExpoSpeechRecognitionModule != null;
}

export interface SpeechRecognitionConfig {
  /**
   * The number of milliseconds of silence before we assume the user has stopped speaking.
   * @default 3000
   */
  cooldownMs?: number;
  /**
   * The language to recognize. Use BCP-47 format.
   * Examples: 'en-US' (English), 'bn-IN' or 'bn-BD' (Bengali).
   * @default 'en-US'
   */
  lang?: string;
  /**
   * Provide a list of words or letters you are expecting the user to say.
   * This heavily biases the recognition engine to listen for these specific sounds,
   * which is incredibly important when listening for single letters (like "A") or short words.
   */
  expectedWords?: string[];
  /**
   * Restrict to offline on-device recognition if true.
   * @default false
   */
  requiresOnDeviceRecognition?: boolean;
  /**
   * Target letter for checking if ANY word starts with it.
   */
  expectedLetter?: string;
}

/**
 * Listens to the user's voice and returns the recognized text asynchronously.
 * Automatically stops listening when the user stops speaking for the specified cooldown duration.
 *
 * @param config Configuration options for language, cooldown, and contextual hints.
 * @returns A Promise that resolves to the final recognized string.
 */
export async function listenForSpeech(config: SpeechRecognitionConfig = {}): Promise<string> {
  if (!ExpoSpeechRecognitionModule) {
    console.warn(
      '[SpeechRecognition] Native module ExpoSpeechRecognition is not available in Expo Go. A development build (npx expo run:android) is required for voice recognition.',
    );
    throw new Error(
      'Speech recognition requires a development build and is not available in Expo Go.',
    );
  }

  const {
    cooldownMs = 3000,
    lang = 'en-US',
    expectedWords,
    requiresOnDeviceRecognition = false,
    expectedLetter,
  } = config;

  // 1. Request microphone and speech recognition permissions
  const { granted } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
  if (!granted) {
    throw new Error('Speech recognition permission denied by user.');
  }

  return new Promise((resolve, reject) => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let finalResult = '';

    const clearSilencingTimeout = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const cleanupAndStop = () => {
      clearSilencingTimeout();
      resultListener.remove();
      errorListener.remove();
      endListener.remove();

      // Stop the underlying recognition engine
      try {
        ExpoSpeechRecognitionModule?.stop();
      } catch {
        // Ignore stop errors if it's already stopped
      }
    };

    const resetSilencingTimeout = () => {
      clearSilencingTimeout();
      timeoutId = setTimeout(() => {
        // User hasn't spoken for `cooldownMs`. Resolve with whatever we have so far.
        cleanupAndStop();
        resolve(finalResult.trim());
      }, cooldownMs);
    };

    // 2. Attach listeners
    const resultListener = ExpoSpeechRecognitionModule.addListener('result', (event) => {
      // Whenever we get a partial or final result, user is actively speaking! Reset the silent timeout.
      resetSilencingTimeout();

      if (event.results && event.results.length > 0) {
        // The first result in the array is usually the highest confidence transcript
        finalResult = event.results[0].transcript;

        // --- FAST-EXIT LOGIC FOR SINGLE WORDS/LETTERS ---
        // If the engine is in continuous mode, it normally waits for 3 seconds of silence.
        // But for ABCD games, if they say the expected word, we want to succeed instantly!
        const spokenLower = finalResult.toLowerCase();
        let hasMatch = false;

        if (expectedWords && expectedWords.length > 0) {
          // We use word boundaries \b to ensure 'c' doesn't match 'back' or 'car'
          hasMatch = expectedWords.some((keyword) => {
            const escapedKeyword = keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'i');
            return regex.test(spokenLower);
          });
        }

        // Feature: Allow ANY word that starts with the expected letter!
        if (!hasMatch && expectedLetter) {
          const words = spokenLower.split(/\s+/);
          hasMatch = words.some((w) => w.startsWith(expectedLetter.toLowerCase()));
        }

        if (hasMatch) {
          cleanupAndStop();
          resolve(finalResult.trim());
          return; // Exit listener immediately!
        }
      }

      // If the engine natively declares this result as final, we can stop immediately.
      if (event.isFinal) {
        cleanupAndStop();
        resolve(finalResult.trim());
      }
    });

    const errorListener = ExpoSpeechRecognitionModule.addListener('error', (event) => {
      cleanupAndStop();
      reject(new Error(event.error));
    });

    const endListener = ExpoSpeechRecognitionModule.addListener('end', () => {
      // The engine naturally ended listening.
      cleanupAndStop();
      resolve(finalResult.trim());
    });

    // 3. Start listening
    try {
      ExpoSpeechRecognitionModule.start({
        lang,
        interimResults: true, // Crucial for getting partial updates to reset the silent timeout!
        maxAlternatives: 1,
        contextualStrings: expectedWords,
        requiresOnDeviceRecognition,
        iosTaskHint: 'search', // 'search' mode expects short words/phrases instead of long dictation
      });

      // Start the initial countdown. If they say absolutely nothing, this will trigger.
      resetSilencingTimeout();
    } catch (e) {
      cleanupAndStop();
      reject(e);
    }
  });
}

/**
 * Forcefully aborts any active speech recognition session.
 */
export function stopListening() {
  if (!ExpoSpeechRecognitionModule) return;
  try {
    ExpoSpeechRecognitionModule.stop();
  } catch {
    // Ignore errors if not listening
  }
}
