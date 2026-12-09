# Project Progress

## Completed & Working

- **Onboarding & Profile**:
  - Light theme-matched onboarding screen (`src/app/index.tsx`) with `WelcomeBackgroundWatermark`, global `Mogra` typography, mother-tongue selection (`en` / `bn`), `baby-cow` Skia sprite (`leaning` → `idle` → click-locked `gettingup` transition on Save & Continue), and learner profile (`name`, `age`) persisted via `useUserStore`.
- **Navigation & Shell**:
  - Expo Router stack (`src/app/_layout.tsx`) with `LilitaOne` font loading, Reanimated strict-mode logger config, splash-gated `preloadHighPriorityStartupAssets()` + non-blocking `warmDeferredBackgroundAssets()` (`src/constants/startupAssets.ts`, `src/utils/startupLoader.ts`), preloaded/primed SFX (`src/utils/audioControl.ts`), and `(tabs)` (`home`, `game`, `settings`).
- **Home Screen (`src/app/(tabs)/home.tsx`)**:
  - Header with avatar, localized greeting (`useTranslation()`), and Settings shortcut.
  - Background watermark layer (`HomeBackgroundWatermark`).
  - Sliding learning-language toggle (`LearningLanguageToggle`) backed by `useSettingsStore().learningLanguage`.
  - Full-width `1:1` gradient `MenuCard`s with language-reactive cow (alphabets) and bear (numbers) artwork.
  - Weekly Star Progress visual indicator (static placeholder `12 / 20`).
- **Alphabet Learning Module**:
  - `src/app/learn-alphabets.tsx` (3-per-row animated `Button3D` letter grid in `AppFonts.Mogra` reacting to `learningLanguage` without top toggle).
  - `src/app/learn-abcd.tsx` (horizontal landscape letter lessons with `ENGLISH_LETTERS_BACKGROUND` / `BENGALI_LETTERS_BACKGROUND`, bottom-line controls, center bear above `Hear Letter`, shrunk chalkboard shifted right, and a lazy `40%`-width left-side `LessonSpriteConfig` reward sprite + audio overlay playing only on correct pronunciation — Letters `A`–`G` wired to `aForAppleCharacter` + `SOUND_A_FOR_APPLE`, `bForBearCharacter` + `SOUND_B_FOR_BEAR`, `cForCatCharacter` + `SOUND_C_FOR_CAT`, `dForDogCharacter` + `SOUND_D_FOR_DOG`, `eForElephantCharacter` + `SOUND_E_FOR_ELEPHANT`, `fForFishCharacter` + `SOUND_F_FOR_FISH`, `gForGrapeCharacter` + `SOUND_G_FOR_GRAPE`).
- **Mini-Games & Playgrounds**:
  - `src/app/games/index.tsx` (Mini Games menu).
  - `src/app/games/physics-word-builder.tsx` (Matter.js physics word building).
  - `src/app/games/pop-baloon-to-make-word.tsx` (balloon pop word game).
  - `src/app/games/trace-letter.tsx` (letter tracing).
  - `src/app/(tabs)/game.tsx` (Skia canvas interactive playground with `ScoreCounter` and `FallingCircles`).
- **Settings (`src/app/(tabs)/settings.tsx`)**:
  - Mother tongue switch, Light/Dark theme toggle, vibration toggle, tap sound toggle, profile reset.

## Placeholder / Pending Implementation

- **Home Menu Destinations**: `Learn Numbers`, `Drawing Fun`, `Poetry & Games`, and `Word Explorer` cards on `home.tsx` currently have no-op `onPress={() => {}}`.
- **Alphabet Poems**: Card in `learn-alphabets.tsx` currently has `onPress={() => {}}`.
- **Progress Persistence**: `src/store/progressStore.ts` and `src/store/gameStore.ts` are currently placeholders; Weekly Star Progress on Home is static (`12 / 20`).
- **Unused Template Artifacts**: `animated-icon.tsx`, `animated-icon.web.tsx`, `app-tabs.tsx`, `web-badge.tsx` reference missing template PNGs and are unused by active routes.
