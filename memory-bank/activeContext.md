# Active Context

## Current Focus

Refining the Home Screen (`src/app/(tabs)/home.tsx`) into a visual-first, bilingual learning hub and establishing structured project memory (`memory-bank/`) and workspace skills (`.agents/skills/`).

## Recent Changes Completed

1. **Home Screen 1:1 Gradient MenuCards (`src/components/MenuCard.tsx`)**:
   - Converted horizontal bar buttons into full-width `aspectRatio: 1` cards with a `6px` colored border frame, `Button3D` press depth (`depth={6}`), full-bleed `expo-image`, and a bottom `LinearGradient` overlay fading smoothly upward to transparent.
2. **WebP Image Pipeline (`src/assets/images/`)**:
   - Converted all 17 `.jpg`/`.png` files in `src/assets/images/` to `.webp` (`15.80 MB` → `1.41 MB`, `91.1%` reduction) and updated references in `src/constants/images.ts`, `src/app/(tabs)/game.tsx`, and `src/components/common/scoreCounter.tsx`.
3. **Home Screen Top Section, Watermarks & Learning Language Toggle**:
   - Removed the "Ready for Fun?" banner from `src/app/(tabs)/home.tsx`.
   - Added `HomeBackgroundWatermark` (`src/components/HomeBackgroundWatermark.tsx`) for balanced decorative watermarks across the screen.
   - Added `learningLanguage: 'english' | 'bengali'` to `useSettingsStore` (`src/store/settingsStore.ts`), keeping it independent of `userStore.motherTongue`.
   - Built `LearningLanguageToggle` (`src/components/LearningLanguageToggle.tsx`) with a white `#FFFFFF` track, transparent `abc-latter-image.webp` (left) and `bengali-latter-image.webp` (right), and a Reanimated `withSpring` sliding rounded-button active indicator.
   - Wired `Learn Alphabets` (cow) and `Learn Numbers` (bear) card artwork on `home.tsx` to switch between English and Bengali image variants dynamically, and synced `learn-alphabets.tsx` with `learningLanguage`.
4. **Structured Memory Bank & Skills**:
   - Created `memory-bank/*`, `.agents/rules/twinkle-star-core.md`, and `.agents/skills/*` for consistent kids-focused development.
5. **Startup Priority Asset Preloading & Zero-Latency Audio**:
   - Created `src/constants/startupAssets.ts` (`HIGH_PRIORITY_STARTUP_IMAGES`, `HIGH_PRIORITY_STARTUP_AUDIO`, `CRITICAL_STARTUP_FONTS`, `DEFERRED_BACKGROUND_IMAGES`) and `src/utils/startupLoader.ts` (`preloadHighPriorityStartupAssets` awaited before `SplashScreen.hideAsync()`, plus `warmDeferredBackgroundAssets`).
   - Added `SOUND_TAP` to `src/constants/sound-effects.ts`.
   - Upgraded `src/utils/audioControl.ts` (`preloadAudioAssets`, `startAudioKeepAlive` with `SOUND_SILENCE_KEEPALIVE` foreground loop to prevent Android Audio HAL 3s standby swallowing 209ms taps after idle pauses, `keepAudioSessionActive: true`, `waitForPlayerLoaded`, `primePlayerSilently`, `player.pause()` + `seekTo(0)` on `didJustFinish` with `restartingPlayers` guard, and synchronous fast-path playback in `playPreparedPlayer`), wired startup gating in `src/app/_layout.tsx`, and added `triggerInteraction` to Home Settings and Onboarding buttons.
   - Renamed space/`&`-containing image filenames in `src/assets/images/` (`cartoon-blue-bare-listen-and-learn-poems.webp`, `cartoon-paintbrush-draw-and-learn-number.webp`) so Android `ExpoAsset.downloadAsync` (`java.net.URI`) succeeds cleanly, and made `startupLoader.ts` load per-asset via `Promise.allSettled`.
6. **Welcome Page Redesign, Global `'Mogra'` Font & Baby Cow Sprite Sequence**:
   - Installed `@expo-google-fonts/mogra` and registered `Mogra` + `Mogra_400Regular` globally in `CRITICAL_STARTUP_FONTS` (`src/constants/startupAssets.ts`), `AppFonts` (`src/constants/theme.ts`), and `src/theme/typography.ts`.
   - Added `SPRITE_BABY_COW` (`src/assets/sprites/baby-cow.webp`) to `src/constants/images.ts` and `HIGH_PRIORITY_STARTUP_IMAGES`, and mapped `leaning` (`0..34`), `gettingup` (`35..60`), and `idle` (`61..121`) in `src/data/characters/babyCow.ts`.
   - Extended `useAnimatedSprite` (`src/hooks/useAnimatedSprite.ts`) with `onComplete` in `PlayOptions`, and added `disabled` support to `Button3D` (`src/components/Button3D.tsx`).
   - Redesigned `src/app/index.tsx` with `WelcomeBackgroundWatermark` (`#FFFDF5` light theme), `Mogra` typography, `babyCowCharacter` (`leaning` → `idle` loop), and click-locked `gettingup` transition on Save & Continue before navigating to `/(tabs)/home`.

## Active Considerations / Next Steps

- Remaining placeholder cards on Home (`Learn Numbers`, `Drawing Fun`, `Poetry & Games`, `Word Explorer`) currently have `onPress={() => {}}` and need dedicated routes/curricula when scheduled.
- `Alphabet Poems` on `learn-alphabets.tsx` also currently has `onPress={() => {}}`.
- Template files in `src/components/` (`animated-icon*.tsx`, `app-tabs.tsx`, `web-badge.tsx`) still reference nonexistent `@/assets/images/*.png` paths from the Expo starter template; leave untouched unless cleaning up unused template files.
