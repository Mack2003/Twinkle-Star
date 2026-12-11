import { useEffect, useState } from 'react';
import { Image, Platform } from 'react-native';

import { SkImage, Skia } from '@shopify/react-native-skia';

const decodedSkImageCache = new Map<number, SkImage>();
const inFlightSkImageLoads = new Map<number, Promise<SkImage | null>>();

function resolveNativeAssetUri(source: number): string | null {
  if (Platform.OS === 'web') return null;
  const resolved = Image.resolveAssetSource(source);
  return resolved?.uri ?? null;
}

/**
 * Decodes and caches a bundled image asset as a single shared SkImage across mounts.
 * Returns null on Web so callers fall back to Skia's built-in `useImage`.
 */
export async function preloadSharedSkiaImage(source: number): Promise<SkImage | null> {
  const cached = decodedSkImageCache.get(source);
  if (cached) return cached;

  const existingLoad = inFlightSkImageLoads.get(source);
  if (existingLoad) return existingLoad;

  const uri = resolveNativeAssetUri(source);
  if (!uri) return null;

  const loadPromise = Skia.Data.fromURI(uri)
    .then((data) => {
      const skImage = Skia.Image.MakeImageFromEncoded(data);
      if (skImage) {
        decodedSkImageCache.set(source, skImage);
      }
      return skImage;
    })
    .catch((err) => {
      console.warn('[skiaImageCache] Failed to decode shared SkImage:', err);
      return null;
    })
    .finally(() => {
      inFlightSkImageLoads.delete(source);
    });

  inFlightSkImageLoads.set(source, loadPromise);
  return loadPromise;
}

/**
 * React hook returning a shared decoded SkImage for a bundled numeric module asset.
 * Concurrent callers share a single decode and single GPU texture instance in memory.
 */
export function useSharedSkiaImage(source: unknown): SkImage | null {
  const moduleId = typeof source === 'number' && Platform.OS !== 'web' ? source : null;
  const cached = moduleId !== null ? (decodedSkImageCache.get(moduleId) ?? null) : null;
  const [loadedEntry, setLoadedEntry] = useState<{ id: number; image: SkImage } | null>(null);

  useEffect(() => {
    if (moduleId === null || cached !== null) {
      return;
    }

    let isMounted = true;
    void preloadSharedSkiaImage(moduleId).then((loaded) => {
      if (isMounted && loaded) {
        setLoadedEntry({ id: moduleId, image: loaded });
      }
    });

    return () => {
      isMounted = false;
    };
  }, [moduleId, cached]);

  if (moduleId === null) return null;
  if (cached) return cached;
  return loadedEntry?.id === moduleId ? loadedEntry.image : null;
}
