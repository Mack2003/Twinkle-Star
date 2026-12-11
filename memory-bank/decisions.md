# Architectural Decision Records (ADRs)

## ADR-001: Separate `learningLanguage` from `motherTongue`

- **Date**: 2026-12-07
- **Context**: `userStore.motherTongue` (`'en' | 'bn'`) drives UI translations (`useTranslation()`). Users need to toggle which language's curriculum they are learning (e.g., a Bengali-speaking child learning English alphabets, or an English-speaking child learning Bengali numbers) without changing the app's UI language.
- **Decision**: Added persisted `learningLanguage: 'english' | 'bengali'` to `useSettingsStore` (`src/store/settingsStore.ts`), controlled by `LearningLanguageToggle` on Home and synced with `learn-alphabets.tsx` (`lang` route param + store).
- **Consequences**: Home artwork (cow/bear variants) and downstream curriculum screens react immediately to `learningLanguage` while `motherTongue` remains strictly for UI localization.

## ADR-002: WebP-First Image Assets in `src/assets/images/`

- **Date**: 2026-12-07
- **Context**: 17 `.jpg`/`.png` assets in `src/assets/images/` totaled `15.80 MB`, inflating bundle size.
- **Decision**: Converted all images in `src/assets/images/` to `.webp` (Pillow `quality=90, alpha_quality=100, method=6`), removed originals, and verified `expo/metro-config` includes `webp` by default.
- **Consequences**: Total image footprint dropped to `1.41 MB` (`91.1%` saved) while preserving transparency and crispness for `expo-image` and Skia `useImage`.

## ADR-003: Full-Width 1:1 Gradient `MenuCard` Layout

- **Date**: 2026-12-07
- **Context**: Horizontal `90px` menu rows undersold the `1024×1024` character illustrations on the Home screen.
- **Decision**: Redesigned `MenuCard` (`src/components/MenuCard.tsx`) as a full-width `aspectRatio: 1` card inside `Button3D` (`depth={6}`, `6px` colored frame, `adjustColor(color, 0.25)` shadow) with full-bleed `expo-image` and a bottom `expo-linear-gradient` overlay fading upward to transparent.
- **Consequences**: Artwork takes center stage with reliable white-text legibility across both bright and dark illustrations.

## ADR-004: White-Track Sliding `LearningLanguageToggle` & Background Watermarks

- **Date**: 2026-12-07
- **Context**: Replaced the static "Ready for Fun?" banner on Home with a playful background watermark layer and an image-based language switcher (`abc-latter-image.webp` / `bengali-latter-image.webp`, both transparent).
- **Decision**: Used a solid `#FFFFFF` track for crisp rendering of transparent letter art, a Reanimated `withSpring` sliding rounded-button active indicator (`#E6F4FE` with `#0099FF` 3D border), and `HomeBackgroundWatermark` behind screen content.
- **Consequences**: High visual polish on both Light and Dark themes without blocking touch targets (`pointerEvents="none"` on watermarks).

## ADR-005: Priority-Tiered Startup Asset Preloading & Warmed SFX Pool

- **Date**: 2026-12-07
- **Context**: First 1–2 UI taps after launch had missing/delayed tap SFX because `createAudioPlayer` ran lazily/unawaited alongside `initAudioMode()`, `seekTo(0)` raced `play()`, and critical first-screen images/SFX had no splash-gated preload manifest.
- **Decision**: Introduced `src/constants/startupAssets.ts` (`CRITICAL_STARTUP_*` vs `HIGH_PRIORITY_BACKGROUND_IMAGES`) and `src/utils/startupLoader.ts` (`preloadCriticalStartupAssets` with a 5s timeout guard before `SplashScreen.hideAsync()`, plus `warmBackgroundAssets()` afterward). Upgraded `src/utils/audioControl.ts` to await `initAudioMode()`, unpack via `Asset.loadAsync`, call `expo-audio` `preload()`, warm cached `AudioPlayer`s with `keepAudioSessionActive: true` until `isLoaded`, rewind on `didJustFinish`, and take a synchronous `play()` fast path when parked at `0`.
- **Consequences**: First-paint images, fonts, and tap/win SFX are ready before user interaction; future high-priority assets only require adding a constant to `startupAssets.ts`.

## ADR-006: Global `'Mogra'` Font & Baby-Cow Sprite-Driven Welcome Screen

- **Date**: 2026-12-08
- **Context**: Needed a light, kid-friendly welcome screen matching Twinkle Star's theme colors, global `'Mogra'` typography, and an animated `baby-cow` sprite sequence (`leaning` -> `idle`, then locking clicks to play `gettingup` before navigating on Save & Continue).
- **Decision**: Installed `@expo-google-fonts/mogra`, registered `Mogra`/`Mogra_400Regular` in `CRITICAL_STARTUP_FONTS` + `AppFonts` + `src/theme/typography.ts`, mapped `src/assets/sprites/baby-cow.webp` in `src/data/characters/babyCow.ts`, extended `useAnimatedSprite` with `onComplete`, added `disabled` to `Button3D`, and redesigned `src/app/index.tsx` with `WelcomeBackgroundWatermark`.
- **Consequences**: `'Mogra'` is available everywhere via `fontFamily: 'Mogra'` or `AppFonts.Mogra`, and submission lock prevents duplicate taps during the exit animation.

## ADR-007: Foreground Silent PCM Keep-Alive for Android Audio HAL Standby

- **Date**: 2026-12-08
- **Context**: `AudioPreloadManager` and `playerCache` keep `tap-sound.mp3` loaded in RAM permanently, yet tapping after a >3s idle pause produced silence while rapid taps worked. Inspection showed `tap-sound.mp3` is only `209 ms` long (`8` MP3 frames), and Android's Audio HAL/AudioFlinger suspends output after ~3s of silence—the ~150–250ms hardware wake-up swallowed the entire 209ms tap clip.
- **Decision**: Added a 1-second zero-amplitude PCM WAV (`src/assets/audio/silence-keepalive.wav`) played as a foreground-only loop at `volume = 0.01` (`startAudioKeepAlive()` in `src/utils/audioControl.ts`), paused automatically on backgrounding (`AppState`) or when `soundEnabled` is `false`, with `interruptionMode: 'mixWithOthers'`.
- **Consequences**: Android's audio mixer stays open in foreground with zero audible output so short UI tap sounds play cleanly even after long user pauses.

## ADR-008: Per-Screen Landscape Orientation for Play Alphabets (`learn-abcd.tsx`)

- **Date**: 2026-12-08
- **Context**: `src/app/learn-abcd.tsx` displays illustrated 16:9 landscape scene backgrounds (`english-latters-background.webp` and `bengali-latters-background.webp`) and side-by-side bear + letter chalkboard controls, while the rest of the app runs in Portrait mode. With `app.json` `"orientation": "portrait"`, iOS native builds restrict runtime landscape rotation.
- **Decision**: Installed `expo-screen-orientation@~57.0.3`, configured `app.json` `"orientation": "default"` with `expo-screen-orientation` (`initialOrientation: "PORTRAIT"`), locked `OrientationLock.PORTRAIT_UP` on app root mount in `src/app/_layout.tsx`, and used `useFocusEffect` inside `src/app/learn-abcd.tsx` to lock `OrientationLock.LANDSCAPE` while focused and restore `OrientationLock.PORTRAIT_UP` on blur/exit.
- **Consequences**: Play Alphabets opens cleanly in full horizontal mode with edge-to-edge scene artwork and a bottom-row action bar while every other route stays strictly portrait.

## ADR-009: Dynamic `motherTongue` Defaulted to Bengali (`'bn'`) with Feature Flag

- **Date**: 2026-12-11
- **Context**: Users should currently experience UI labels and tutor speech prompts in Bengali regardless of whether they are practicing English or Bengali alphabets, without seeing mother-tongue selection controls in Onboarding or Settings, while keeping the multi-language architecture ready for future English mother-tongue re-enablement.
- **Decision**: Added `DEFAULT_MOTHER_TONGUE: 'bn'` and `MOTHER_TONGUE_SELECTION_ENABLED = false` to `useUserStore` (`src/store/userStore.ts`), enforced `DEFAULT_MOTHER_TONGUE` during storage rehydration while `MOTHER_TONGUE_SELECTION_ENABLED` is false, and gated mother-tongue UI controls in `src/app/index.tsx` and `src/app/(tabs)/settings.tsx`. All `useTranslation()` and `speakText()` paths continue reading `motherTongue` dynamically from `useUserStore` while `useSettingsStore().learningLanguage` stays independent.
- **Consequences**: Every screen and lesson voiceover speaks Bengali now, and re-enabling English mother-tongue selection later is a single-flag flip.

## ADR-010: Skia Dual-Gate Letter Tracing Verification & Shared Curriculum Pipeline

- **Date**: 2026-12-11
- **Context**: Hand-coded `(x, y)` dot arrays in `trace-letters.ts` and `traceLettersBn.ts` did not scale to complex curved and multi-part Bengali letters (`অ–ঁ`), allowed unordered scribble passes, and forced single-stroke drawing.
- **Decision**: Built `src/utils/traceVerification.ts` using Skia's HarfBuzz-shaped `SkParagraph` (with `FontMgr.System()` fallback) rendered onto CPU-backed raster surfaces (`Skia.Surface.Make` + `.makeNonTextureImage()`) to generate an ink-centered translucent stencil `SkImage` and extract a 1px centerline skeleton via Zhang-Suen thinning. Both the skeleton template and user strokes are uniformly resampled (`resamplePolylines`, `N = 120`) in `[0, canvasSize]` coordinate space and evaluated via bidirectional nearest-neighbor Chamfer distance mapped through exponential decay ($\text{Score} = e^{-k \cdot d} \times 100$, `k = 6.5`, passing at `>= 80%`) plus disconnected-component coverage so complex Bengali multi-stroke/reversed tracings stay accurate and speed-invariant. Derived all 26 English and 50 Bengali tracing levels dynamically from `alphabetLessons` / `alphabetLessonsBn` via `buildTraceLevels()`, and shared `AlphabetGridBrowser` and `LetterNavArrowButton` across learning and drawing flows.
- **Consequences**: Zero duplicated letter definitions, pixel-aligned guides for every English and Bengali letter (including disconnected dots/matras like `ড়`, `ঢ়`, `য়`, `ঃ`, `ঁ`), and consistent UI across `/drawing`, `/drawing/letters`, `/learn-alphabets`, `/learn-abcd`, and `/games/trace-letter`, with both `learn-abcd.tsx` and `trace-letter.tsx` sharing landscape orientation (`src/utils/orientationLock.ts`) seamlessly.
