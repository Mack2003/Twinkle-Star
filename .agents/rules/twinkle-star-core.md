---
description: Core architectural invariants, Expo 57 / RN 0.86 rules, dual-language model, and test-freeze policy for Twinkle Star.
---

# Twinkle Star Core Rules

1. **Expo SDK 57 First**: Check `https://docs.expo.dev/versions/v57.0.0/` before adopting or changing Expo module APIs.
2. **Dual-Language Invariant**:
   - Never conflate `useUserStore().motherTongue` (`'en' | 'bn'`, UI i18n) with `useSettingsStore().learningLanguage` (`'english' | 'bengali'`, subject curriculum & artwork).
   - Screens under `learn-*` and `games/*` should honor both `learningLanguage` from `useSettingsStore` and `lang` route params.
3. **RN 0.86 + Reanimated 4 Safety**:
   - Never read or write `sharedValue.value` during React render; animate via `useEffect` and `useAnimatedStyle`.
   - Use `StyleSheet.absoluteFill` in `style={[StyleSheet.absoluteFill, ...]}` rather than spreading `StyleSheet.absoluteFillObject` (which triggers TS2551 in current RN types).
4. **Assets & Startup Preloading**:
   - Store all images in `src/assets/images/` as `.webp` and register them in `src/constants/images.ts`; register sound effects in `src/constants/sound-effects.ts`.
   - Flag any primary/high-priority images, fonts, or global SFX in `src/constants/startupAssets.ts` (`HIGH_PRIORITY_STARTUP_*` for splash-gated preload, `DEFERRED_BACKGROUND_IMAGES` for optional post-splash warmup).
   - Always stop TTS (`stopSpeaking()`) and speech recognition (`stopListening()`) in `useEffect` cleanup on unmount.
5. **Memory Bank Maintenance**:
   - Read `memory-bank/` before large changes and update `activeContext.md` / `progress.md` / `decisions.md` afterward.
6. **Testing Policy**:
   - Do **not** write new tests or execute Jest/test runners until the user explicitly writes `"THIS IS THE COMMEND TO START WORKING ON NATUREL FLOW OF TEST"`.
