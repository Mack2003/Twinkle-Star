import * as ScreenOrientation from 'expo-screen-orientation';

let pendingPortraitTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Locks screen to landscape immediately, cancelling any deferred portrait restore
 * queued by a blurring landscape route (prevents flicker when transitioning between
 * two landscape screens such as Play Alphabets -> Letter Tracing).
 */
export function lockLandscapeOrientation(): void {
  if (pendingPortraitTimer) {
    clearTimeout(pendingPortraitTimer);
    pendingPortraitTimer = null;
  }
  ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
}

/**
 * Schedules restoring portrait orientation shortly after blur unless another
 * landscape screen immediately claims focus.
 */
export function schedulePortraitOrientationRestore(): void {
  if (pendingPortraitTimer) {
    clearTimeout(pendingPortraitTimer);
  }
  pendingPortraitTimer = setTimeout(() => {
    pendingPortraitTimer = null;
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
  }, 60);
}
