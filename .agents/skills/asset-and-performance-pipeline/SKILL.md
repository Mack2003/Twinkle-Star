---
name: asset-and-performance-pipeline
description: >-
  Guides managing and optimizing images, sprites, fonts, and media assets in Twinkle Star
  for minimal bundle size and fast rendering. Use when adding new images, converting assets
  to WebP, registering image constants, or optimizing asset loading.
---

# Asset & Performance Pipeline

Keep Twinkle Star's app bundle lean and rendering snappy across Android, iOS, and Web.

## Image Asset Standards

1. **WebP Format & URI-Safe Filenames for `src/assets/images/`**:
   - All UI and illustration assets in `src/assets/images/` must be stored as `.webp`.
   - **Never use spaces or `&` in asset filenames** (e.g., use kebab-case like `cartoon-blue-bare-listen-and-learn-poems.webp`): Android `ExpoAsset.downloadAsync` parses Metro asset URLs via `java.net.URI` and rejects unencoded spaces.
   - When adding `.jpg` or `.png` images, convert them to `.webp` using Pillow (`quality=90, alpha_quality=100, method=6`, with `ImageOps.exif_transpose`) and remove the originals.
   - `expo/metro-config` in Expo 57 includes `webp` in `assetExts` by default.
2. **Centralized Asset Registry**:
   - Export all `src/assets/images/*.webp` assets from [images.ts](../../../src/constants/images.ts) using `require('@/assets/images/...')` and consume them via named constants (except direct Skia `useImage(require(...))` calls where needed).
3. **Rendering & Transparency**:
   - Use `expo-image` (`Image`) with explicit `contentFit` (`"cover"` for full-bleed cards, `"contain"` for transparent logos/letter badges).
   - Place transparent assets on explicit `#FFFFFF` (or intentional solid/gradient) surfaces so dark/light themes never hurt legibility.
4. **Two-Tier Startup & Route Preloading**:
   - **High-Priority App-Start Assets** ([startupAssets.ts](../../../src/constants/startupAssets.ts) + [startupLoader.ts](../../../src/utils/startupLoader.ts)):
     - Add high-priority startup images to `HIGH_PRIORITY_STARTUP_IMAGES`, global/frequent SFX (like tap/win) to `HIGH_PRIORITY_STARTUP_AUDIO`, fonts to `CRITICAL_STARTUP_FONTS`, and remote URLs to `REMOTE_STARTUP_IMAGE_URLS`. `SplashScreen.hideAsync()` in `_layout.tsx` waits until all high-priority local assets and audio players finish loading and priming.
     - Add optional lower-priority images to `DEFERRED_BACKGROUND_IMAGES` so `warmDeferredBackgroundAssets()` caches them after splash hides.
   - **Audio Warm-Up Discipline** ([audioControl.ts](../../../src/utils/audioControl.ts)):
     - Never create short SFX players lazily at tap time or race unawaited `seekTo(0)` against `play()`; route SFX through `preloadAudioAssets`, `playSound`, and `playSoundEffect`.
   - **Per-Screen Heavy Assets**:
     - Use `PageLoader` before starting interactive lessons or games so large sprite sheets and level media decode before animations/TTS begin.

## Verification

1. Confirm no stray `.jpg`/`.jpeg`/`.png` remain in `src/assets/images/`.
2. Run `npx tsc --noEmit` and `npx eslint src/constants/images.ts` (plus any modified files).
