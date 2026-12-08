# Bilingual Curriculum Architecture Reference

## Lesson Data Patterns

- English alphabets: `src/data/alphabets.ts` (`alphabetLessons`)
- Bengali alphabets: `src/data/alphabetsBn.ts` (`alphabetLessonsBn`)
- Select dataset via `const isBengaliLearning = lang === 'bengali';` (matching `learn-abcd.tsx` and `games/*`).

## Speech & Audio Lifecycle

- Always wait for `PageLoader` / `hasAssetsLoaded` before firing opening TTS prompts so audio does not overlap loading transitions.
- Always clean up in `useEffect(() => () => { stopSpeaking(); stopListening(); }, [])`.
- Always guard speech recognition calls with `isSpeechRecognitionSupported()` so Expo Go without native `ExpoSpeechRecognition` falls back gracefully instead of crashing.

## Syncing Learning Language Across Screens

- Home screen (`src/app/(tabs)/home.tsx`) updates `useSettingsStore().setLearningLanguage` via `LearningLanguageToggle`.
- `src/app/learn-alphabets.tsx` reads `lang` route param or `learningLanguage`, and calls both `setLearningLanguage(nextLang)` and `router.setParams({ lang: nextLang })` when switched.
