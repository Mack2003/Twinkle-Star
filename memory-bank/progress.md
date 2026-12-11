# Project Progress

## Completed & Working

- **Onboarding & Profile**:
  - Light theme-matched onboarding screen (`src/app/index.tsx`) with `WelcomeBackgroundWatermark`, global `Mogra` typography, mother-tongue selection (`en` / `bn`), `baby-cow` Skia sprite (`leaning` → `idle` → click-locked `gettingup` transition on Save & Continue), and optional learner profile (`name`, `age: number | null`) persisted via `useUserStore` (with `'---'` empty display in Settings).
- **Navigation & Shell**:
  - Expo Router stack (`src/app/_layout.tsx`) with `LilitaOne` font loading, Reanimated strict-mode logger config, splash-gated `preloadHighPriorityStartupAssets()` + non-blocking `warmDeferredBackgroundAssets()` (`src/constants/startupAssets.ts`, `src/utils/startupLoader.ts`), preloaded/primed SFX (`src/utils/audioControl.ts`), route-aware faint ambient music (`src/audio/MusicManager.ts`), and `(tabs)` (`home`, `game`, `settings`).
- **Home Screen (`src/app/(tabs)/home.tsx`)**:
  - Header with tappable profile avatar (defaults to `CARTOON_BABBYCOW_LEARN_ALPHABET` and navigates to Settings), localized greeting (`useTranslation()`), and Settings shortcut.
  - Background watermark layer (`HomeBackgroundWatermark`).
  - Sliding learning-language toggle (`LearningLanguageToggle`) backed by `useSettingsStore().learningLanguage`.
  - 2-column title-only compact `MenuCard` grid (`Learn Alphabets`, language-reactive `Draw English/Bengali Letters` → `/drawing/letters`, `Learn Numbers`, `Drawing Fun` → `/drawing`, `Poetry & Games`, `Word Explorer`) with language-reactive cow (alphabets) and bear (numbers) artwork.
  - Weekly Star Progress visual indicator (static placeholder `12 / 20`).
- **Alphabet Learning Module**:
  - `src/components/AlphabetGridBrowser.tsx` & `src/app/learn-alphabets.tsx` (3-per-row animated `Button3D` letter grid in `AppFonts.Mogra` with unified English `A–Z` and separated full-width Bengali `স্বরবর্ণ` / `ব্যঞ্জনবর্ণ` banners).
  - `src/app/learn-abcd.tsx` (horizontal landscape letter lessons across 26 English + 50 Bengali letters with `ENGLISH_LETTERS_BACKGROUND` / `BENGALI_LETTERS_BACKGROUND`, bottom-line controls, shared `LetterNavArrowButton` prev/next controls with frozen boundary states, top-right `DRAW_PAINT_BOARD_CUTOUT` + letter shortcut to `trace-letter`, center bear above `Hear Letter`, shrunk chalkboard shifted right, and lazy `40%`-width left-side `LessonSpriteConfig` reward sprite + audio overlay).
- **Drawing & Letter Tracing Module**:
  - `src/app/drawing/index.tsx` (`MenuCard` Drawing Hub for English & Bengali letter tracing) & `src/app/drawing/letters.tsx` (reuses `AlphabetGridBrowser` into `/games/trace-letter`).
  - `src/utils/traceVerification.ts`, `src/utils/orientationLock.ts`, & `src/app/games/trace-letter.tsx` (horizontal landscape two-column layout with Skia `<Canvas>` + HarfBuzz-shaped stencil overlay, top-of-rail Eraser + Undo buttons above compact circular color dots, centered Hear Letter button, multi-stroke Chamfer + completeness auto-confirmation, `LetterNavArrowButton` prev/next controls, and chunk-paused gentle bilingual initial/wrong speech without success speech across all 26 English + 50 Bengali letters).
- **Mini-Games & Playgrounds**:
  - `src/app/games/index.tsx` (Mini Games menu).
  - `src/app/games/physics-word-builder.tsx` (Matter.js physics word building).
  - `src/app/games/pop-baloon-to-make-word.tsx` (balloon pop word game).
  - `src/app/(tabs)/game.tsx` (Skia canvas interactive playground with `ScoreCounter` and `FallingCircles`).
- **Settings (`src/app/(tabs)/settings.tsx`)**:
  - Kid-friendly circular profile preview with `expo-image-picker` 1:1 cropped photo upload (`src/utils/profileAvatar.ts`) and separated default-cow restore, mother tongue switch (guarded by `MOTHER_TONGUE_SELECTION_ENABLED`), Light/Dark theme toggle, vibration toggle, tap sound toggle, app music toggle, music intensity slider (`SimpleSlider`), and profile reset.

## Placeholder / Pending Implementation

- **Home Menu Destinations**: `Learn Numbers`, `Poetry & Games`, and `Word Explorer` cards on `home.tsx` currently have no-op `onPress={() => {}}`.
- **Alphabet Poems**: Card in `learn-alphabets.tsx` currently has `onPress={() => {}}`.
- **Progress Persistence**: `src/store/progressStore.ts` and `src/store/gameStore.ts` are currently placeholders; Weekly Star Progress on Home is static (`12 / 20`).
- **Unused Template Artifacts**: `animated-icon.tsx`, `animated-icon.web.tsx`, `app-tabs.tsx`, `web-badge.tsx` reference missing template PNGs and are unused by active routes.
