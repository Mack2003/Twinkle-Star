---
name: bilingual-learning-curriculum
description: >-
  Guides implementing English and Bengali bilingual learning modules, localized
  artwork switching, TTS pronunciation, and speech recognition flows in Twinkle Star.
  Use when adding or modifying lessons, language toggles, translations, or speech features.
---

# Bilingual Learning Curriculum

Design and wire English & Bengali educational experiences while keeping **UI mother tongue** strictly separate from **active learning language**.

## Language Separation Rules

1. **Mother Tongue (UI Chrome)**:
   - Stored in `useUserStore().motherTongue` (`'en' | 'bn'`).
   - Consumed via `useTranslation()` (`src/utils/i18n.ts`) backed by `src/locales/en.json` and `src/locales/bn.json`.
   - Use ONLY for navigation labels, headings, settings, and parent/child prompts.
2. **Learning Language (Curriculum & Artwork)**:
   - Stored in `useSettingsStore().learningLanguage` (`'english' | 'bengali'`).
   - Drives localized home card artwork (e.g., English vs Bengali cow/bear variants), `learn-alphabets`, `learn-abcd`, and `games/*` routes.
   - Pass `{ params: { lang: learningLanguage } }` when navigating, and fall back to `useSettingsStore().learningLanguage` if a route param is omitted.

## Adding or Updating a Learning Module

1. Read [language-architecture.md](./references/language-architecture.md) for data structures, TTS, and speech-recognition patterns.
2. Add any new UI strings to **both** `src/locales/en.json` and `src/locales/bn.json` with matching keys.
3. Add localized `.webp` artwork to `src/assets/images/` and export constants from `src/constants/images.ts`.
4. Ensure TTS (`src/utils/speech.ts`) and speech recognition (`src/utils/speechRecognition.ts`) use `isSpeechRecognitionSupported()` safely (for Expo Go compatibility) and stop cleanly on unmount (`stopSpeaking()`, `stopListening()`).
5. Verify changes with `npx tsc --noEmit` and `npx eslint <changed-files>`.
