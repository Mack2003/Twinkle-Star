---
name: educational-mini-game
description: >-
  Guides building 2D kids educational mini-games in Twinkle Star using React Native Skia,
  Matter.js, Gesture Handler, Reanimated, and the custom audio/SFX mixing system.
  Use when creating or fixing interactive games, tracing canvases, physics builders, or sprite animations.
---

# Educational Mini-Game Development

Create smooth, joyful, forgiving 2D mini-games for young learners using Twinkle Star's graphics, physics, and audio subsystems.

## Kid-Friendly Game Design Rules

1. **Forgiving Interaction Tolerances**:
   - Use generous hitboxes, magnetic snap zones, and smooth drag gestures (`react-native-gesture-handler`) sized for small fingers.
   - Avoid harsh "Game Over" penalties; provide gentle visual/audio nudges on wrong choices and big celebrations (`playSoundEffect('win')`, sprite animations, stars) on success.
2. **60fps Graphics & Physics Discipline**:
   - Keep per-frame updates on the UI thread / worklets (`react-native-reanimated` + `@shopify/react-native-skia`) or fixed-step `matter-js` loops without triggering React `setState` every frame.
   - Preload heavy sprite sheets and sounds with `PageLoader` before starting gameplay timers or TTS.
3. **Non-Ducking Game Audio**:
   - Audio mode is initialized globally in `src/app/_layout.tsx` via `initAudioMode()`.
   - Trigger SFX via `playSoundEffect` (`src/utils/audioControl.ts`) and tactile haptics via `triggerInteraction` (`src/utils/vibrationControl.ts`).

## Workflow

1. Read [skia-matter-audio.md](./references/skia-matter-audio.md) to follow the repo's exact Skia, Matter.js, sprite, and audio patterns.
2. Inspect an existing game for reference (`src/app/games/physics-word-builder.tsx`, `pop-baloon-to-make-word.tsx`, or `trace-letter.tsx`).
3. Ensure all gestures, timers, TTS, speech listeners, and animation callbacks clean up on unmount.
4. Run `npx tsc --noEmit` and `npx eslint <changed-files>` after edits. (Do **not** create or run tests unless explicitly authorized.)
