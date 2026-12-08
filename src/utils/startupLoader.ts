import { Asset } from 'expo-asset';
import { Image } from 'expo-image';

import {
  DEFERRED_BACKGROUND_IMAGES,
  HIGH_PRIORITY_STARTUP_AUDIO,
  HIGH_PRIORITY_STARTUP_IMAGES,
  REMOTE_STARTUP_IMAGE_URLS,
} from '@/constants/startupAssets';
import { preloadAudioAssets } from '@/utils/audioControl';

const REMOTE_PREFETCH_TIMEOUT_MS = 6000;

let highPriorityPreloadPromise: Promise<void> | null = null;
let backgroundWarmStarted = false;

async function loadLocalAssetBatch(assetIds: number[], label: string): Promise<void> {
  if (assetIds.length === 0) return;

  const results = await Promise.allSettled(assetIds.map((id) => Asset.loadAsync(id)));
  results.forEach((result, idx) => {
    if (result.status === 'rejected') {
      console.warn(`[startupLoader] ${label} preload warning (index ${idx}):`, result.reason);
    }
  });
}

async function prefetchRemoteImagesWithTimeout(urls: string[]): Promise<void> {
  if (urls.length === 0) return;

  await Promise.race([
    Image.prefetch(urls, 'memory-disk').catch((e) => {
      console.warn('[startupLoader] Remote image prefetch warning:', e);
    }),
    new Promise<void>((resolve) => {
      setTimeout(resolve, REMOTE_PREFETCH_TIMEOUT_MS);
    }),
  ]);
}

/**
 * Preloads all high-priority assets defined in `src/constants/startupAssets.ts`
 * so the native splash screen only hides once images, audio players, and fonts are ready.
 * Local assets always settle cleanly; only remote URLs use a network timeout guard.
 */
export function preloadHighPriorityStartupAssets(): Promise<void> {
  if (highPriorityPreloadPromise) {
    return highPriorityPreloadPromise;
  }

  highPriorityPreloadPromise = Promise.all([
    loadLocalAssetBatch(HIGH_PRIORITY_STARTUP_IMAGES, 'High-priority image'),
    HIGH_PRIORITY_STARTUP_AUDIO.length > 0
      ? preloadAudioAssets(HIGH_PRIORITY_STARTUP_AUDIO).catch((e) => {
          console.warn('[startupLoader] High-priority audio preload warning:', e);
        })
      : Promise.resolve(),
    prefetchRemoteImagesWithTimeout(REMOTE_STARTUP_IMAGE_URLS),
  ]).then(() => undefined);

  return highPriorityPreloadPromise;
}

/**
 * Warms optional deferred assets non-blockingly after the splash screen has hidden.
 */
export async function warmDeferredBackgroundAssets(): Promise<void> {
  if (backgroundWarmStarted || DEFERRED_BACKGROUND_IMAGES.length === 0) {
    return;
  }
  backgroundWarmStarted = true;

  await loadLocalAssetBatch(DEFERRED_BACKGROUND_IMAGES, 'Deferred image');
}
