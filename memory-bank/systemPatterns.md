# System Patterns & Architecture

## Directory Layout (`src/`)

- `src/app/` — Expo Router file-based routes (`_layout.tsx`, `index.tsx`, `(tabs)/`, `learn-alphabets.tsx`, `learn-abcd.tsx`, `games/`).
- `src/components/` — Shared UI (`Button3D`, `MenuCard`, `SubjectCard`, `LearningLanguageToggle`, `HomeBackgroundWatermark`, `AvoidingViewScreenWrapper`, `PageLoader`, `AnimatedSprite`, `GameUI/`, `PhysicsWordBuilder/`).
- `src/constants/` — Asset registry (`images.ts`) and theme tokens (`theme.ts`).
- `src/store/` — Zustand persisted stores (`userStore.ts`, `settingsStore.ts`, `audioStore.ts`).
- `src/data/` — Lesson curricula (`alphabets.ts`, `alphabetsBn.ts`, `characters/blueBear.ts`).
- `src/locales/` — UI translation dictionaries (`en.json`, `bn.json`).
- `src/audio/` & `src/utils/` — Audio mixing (`MusicManager`, `SFXManager`, `audioControl.ts`), haptics (`vibrationControl.ts`), TTS (`speech.ts`), speech recognition (`speechRecognition.ts`), color helper (`color.ts`), i18n (`i18n.ts`).
- `src/assets/` — Static `.webp` images (`images/`), sprite sheets (`sprites/`), audio (`audio/`), fonts (`fonts/`), videos (`videos/`).

## State Management & Persistence Patterns

- **Zustand + `persist` (`createJSONStorage(() => zustandStorage)`)**:
  - Always use `partialize` to explicitly whitelist persisted fields; transient RAM-only flags (e.g. `isMusicPlaying`, `_hasHydrated`) must be excluded from `partialize`.
  - Gate onboarding/hydration redirects on `_hasHydrated` (`useUserStore`) to avoid flicker on startup.
- **Theme Support**:
  - `Colors[theme]` (`ThemeMode.LIGHT` | `ThemeMode.DARK`) from `src/constants/theme.ts` drives screen backgrounds and text colors.

## UI & Component Conventions

- **Screen Wrapper**: Every screen wraps its root with `AvoidingViewScreenWrapper` (`SafeAreaView` + `KeyboardAvoidingView`).
- **Tactile 3D Buttons**: `Button3D` renders a darker bottom shadow layer (`adjustColor(color, 0.25)` or `0.2`) and translates the inner surface down on press.
- **Home Cards (`MenuCard`)**: Full-width `aspectRatio: 1` cards inside `Button3D` with a `6px` colored frame, `expo-image` (`contentFit="cover"`), and a bottom `LinearGradient` (`transparent` → dark) holding title, subtitle, and chevron.
- **Animated Controls (`LearningLanguageToggle`)**: White `#FFFFFF` track for transparent `.webp` artwork, with a Reanimated `withSpring` sliding rounded-button active indicator.
- **Background Watermarks (`HomeBackgroundWatermark`)**: Non-interactive (`pointerEvents="none"`) `StyleSheet.absoluteFill` layer placed behind header and scroll content.

## Animation, Audio & Cleanup Rules

- **Reanimated 4**: Never read/write `sharedValue.value` during React render. Drive transitions via `useEffect` (`withSpring`/`withTiming`) and `useAnimatedStyle`.
- **RN 0.86 StyleSheet note**: Prefer `StyleSheet.absoluteFill` directly in `style={[StyleSheet.absoluteFill, ...]}` rather than spreading `StyleSheet.absoluteFillObject` (which fails TS check `TS2551` in current RN types).
- **Audio & Speech**: Initialize audio session via `initAudioMode()` in `src/app/_layout.tsx` (non-ducking, mix-with-others). Always call `stopSpeaking()` and `stopListening()` on screen unmount.

## Asset Pipeline & Startup Preloading

- All static images in `src/assets/images/` are `.webp` (converted with Pillow `quality=90, alpha_quality=100, method=6`) and imported solely through `src/constants/images.ts` (except direct Skia `useImage(require(...))` calls in `game.tsx` and `scoreCounter.tsx`).
- Global fonts (`LilitaOne` and Google Font `Mogra` via `@expo-google-fonts/mogra`) are registered in `CRITICAL_STARTUP_FONTS` (`src/constants/startupAssets.ts`), loaded in `src/app/_layout.tsx`, and exposed via `AppFonts` (`src/constants/theme.ts`) and `FontFamily` / `Typography` (`src/theme/typography.ts`). Note: omit `fontWeight: 'bold'` on single-weight custom fonts (`Mogra`, `LilitaOne`) so Android does not fall back to system fonts.
- Sound effect modules live in `src/constants/sound-effects.ts` (`SOUND_TAP`, `SOUND_CHILDREN_YEAH_SOUND_ONWINE`, `SOUND_SILENCE_KEEPALIVE`).
- **Startup Priority Manifest (`src/constants/startupAssets.ts`)**:
  - `CRITICAL_STARTUP_FONTS`, `HIGH_PRIORITY_STARTUP_IMAGES`, `HIGH_PRIORITY_STARTUP_AUDIO`, and `REMOTE_STARTUP_IMAGE_URLS` are all awaited by `preloadHighPriorityStartupAssets()` (`src/utils/startupLoader.ts`) before `SplashScreen.hideAsync()` in `src/app/_layout.tsx` (local assets have no short timeout cutoff; only remote URLs use a 6s network timeout).
  - `DEFERRED_BACKGROUND_IMAGES` are warmed non-blockingly via `warmDeferredBackgroundAssets()` right after splash hides.
  - Critical audio uses `preloadAudioAssets()` (`src/utils/audioControl.ts`): awaits `initAudioMode()`, unpacks via `Asset.loadAsync`, calls `expo-audio` `preload()`, starts a foreground-only silent PCM keep-alive loop (`SOUND_SILENCE_KEEPALIVE` at `volume = 0.01`) so Android's Audio HAL doesn't enter 3s standby and swallow the 209ms tap clip after idle pauses, warms `AudioPlayer`s with `keepAudioSessionActive: true`, silently primes `SOUND_TAP`, pauses+rewinds on `didJustFinish`, and plays synchronously when parked at `0`.
