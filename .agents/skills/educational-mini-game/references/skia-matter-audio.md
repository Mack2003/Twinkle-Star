# Skia, Matter.js & Audio Reference

## Existing Game & Sprite References

- **Skia Playground**: `src/app/(tabs)/game.tsx`, `src/components/FallingCircles.tsx`, `src/components/common/scoreCounter.tsx`
- **Physics Word Builder**: `src/app/games/physics-word-builder.tsx` + `src/components/PhysicsWordBuilder/*`
- **Balloon Pop**: `src/app/games/pop-baloon-to-make-word.tsx`
- **Letter Tracing**: `src/app/games/trace-letter.tsx`
- **Sprite System**: `src/components/AnimatedSprite.tsx`, `src/hooks/useAnimatedSprite.ts`, `src/data/characters/blueBear.ts`

## Skia & Asset Notes

- Skia `useImage(require(...))` supports `.webp` assets natively.
- Always guard rendering with `if (!sprite) return null;` until `useImage` finishes decoding.
- On `Canvas`, measure container dimensions via `ref.current?.measure(...)` or `onLayout` rather than hardcoding screen dimensions.

## Audio Managers (`src/audio/`)

- `MusicManager.ts`, `SFXManager.ts`, `SoundManager.ts`, `VolumeController.ts` handle mixing and volume staging (`sfxVolume`, `voiceVolume`, `soundEnabled` in `useSettingsStore`).
