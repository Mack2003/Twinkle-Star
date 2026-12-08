---
name: kids-interactive-ui
description: >-
  Guides designing and building tactile, child-friendly interactive UI in React Native
  and Expo 57 for Twinkle Star. Use when creating or updating screens, cards, toggles,
  navigation controls, illustrations, watermarks, or animations aimed at young learners.
---

# Kids Interactive UI

Build playful, zero-friction interfaces tailored for young children (toddlers & early readers) using Twinkle Star's established components and Reanimated 4 motion system.

## Core Design Principles

1. **Tactile, Oversized Targets**:
   - Keep interactive buttons/cards generous (`>= 56dp` height; full-width `1:1` hero cards or `Button3D` controls) so imprecise young fingers never mis-tap.
   - Wrap tactile buttons in [Button3D.tsx](../../../src/components/Button3D.tsx) with a darker bottom shadow (`adjustColor(color, 0.25)`) and trigger feedback via `triggerInteraction(..., 'click')` from [vibrationControl.ts](../../../src/utils/vibrationControl.ts).
2. **Visual-First Hierarchy**:
   - Let expressive `.webp` character artwork lead; place titles/subtitles over `LinearGradient` scrims (`transparent` → dark) when sitting on illustrations (see [MenuCard.tsx](../../../src/components/MenuCard.tsx)).
   - For transparent artwork controls (such as [LearningLanguageToggle.tsx](../../../src/components/LearningLanguageToggle.tsx)), use a solid `#FFFFFF` surface behind the transparent assets so illustrations stay crisp in both Light and Dark themes.
3. **Expressive, Strict-Safe Motion**:
   - Use `react-native-reanimated` `withSpring` / `withTiming` for sliding pills, bounces, and micro-interactions.
   - Never read `.value` during React render; drive transitions inside `useEffect` and `useAnimatedStyle`.
4. **Atmosphere Without Clutter**:
   - Wrap screens in [AvoidingViewScreenWrapper.tsx](../../../src/components/AvoidingViewScreenWrapper.tsx).
   - Keep background watermarks (`pointerEvents="none"`, low opacity `0.06–0.14`) behind header and scroll layers (see [HomeBackgroundWatermark.tsx](../../../src/components/HomeBackgroundWatermark.tsx)).
   - Respect `Colors[theme]` (`ThemeMode.LIGHT` / `ThemeMode.DARK`) from [theme.ts](../../../src/constants/theme.ts).

## Implementation Workflow

1. Read [kids-ui-patterns.md](./references/kids-ui-patterns.md) for exact layout, color, gradient, and typography tokens used in Twinkle Star.
2. Reuse existing primitives (`AvoidingViewScreenWrapper`, `Button3D`, `MenuCard`, `SubjectCard`, `PageLoader`) before creating new ones.
3. Verify `expo-image` (`contentFit`) and `expo-linear-gradient` usage against Expo SDK 57 docs (`AGENTS.md`).
4. Validate with `npx tsc --noEmit` and `npx eslint <changed-files>`. (Do **not** create or run tests unless explicitly authorized.)
