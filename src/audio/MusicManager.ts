import { AppState } from 'react-native';

import { Asset } from 'expo-asset';
import { AudioPlayer, createAudioPlayer, preload } from 'expo-audio';

import { SOUND_STATIC_BACKGROUND_MUSIC } from '@/constants/sound-effects';
import { useSettingsStore } from '@/store/settingsStore';
import { initAudioMode } from '@/utils/audioControl';

/**
 * Calibrated linear gain ceiling for the ambient background track on static screens.
 * Combined with the default `musicVolume` (0.4), effective gain starts at 0.04 (~ -28 dB),
 * staying very faint and distant while allowing user customization up to 0.10.
 */
export const STATIC_MUSIC_MAX_VOLUME = 0.1;
export const STATIC_MUSIC_VOLUME = 0.04;
const RESUME_FADE_DURATION_MS = 360;
const RESUME_FADE_STEPS = 6;

/**
 * Route allowlist for static/menu/settings browsing screens.
 * Active lessons, tracing canvases, and mini-games are omitted so music pauses there.
 */
const STATIC_MUSIC_ROUTES = new Set<string>([
  '/',
  '/home',
  '/(tabs)/home',
  '/settings',
  '/(tabs)/settings',
  '/learn-alphabets',
  '/drawing',
  '/drawing/letters',
  '/games',
]);

let musicPlayer: AudioPlayer | null = null;
let initPromise: Promise<AudioPlayer | null> | null = null;
let listenersAttached = false;
let currentRoutePath = '/';
let savedResumePositionSec = 0;
let fadeTimer: ReturnType<typeof setInterval> | null = null;

function normalizeRoutePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '');
}

/**
 * Returns whether ambient background music is allowed to play on the given route path.
 */
export function isStaticMusicRoute(pathname: string): boolean {
  return STATIC_MUSIC_ROUTES.has(normalizeRoutePath(pathname));
}

function getTargetMusicVolume(): number {
  const { musicVolume = 0.4 } = useSettingsStore.getState();
  const clamped = Math.max(0, Math.min(1, musicVolume));
  return clamped * STATIC_MUSIC_MAX_VOLUME;
}

function shouldMusicPlayNow(): boolean {
  const { isMusicPlaying, musicEnabled, musicVolume } = useSettingsStore.getState();
  const isForeground = AppState.currentState === 'active';
  return (
    musicEnabled &&
    isMusicPlaying &&
    musicVolume > 0 &&
    isForeground &&
    isStaticMusicRoute(currentRoutePath)
  );
}

function stopVolumeFade() {
  if (fadeTimer) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function fadeInMusicVolume(player: AudioPlayer) {
  stopVolumeFade();

  const targetVolume = getTargetMusicVolume();
  if (targetVolume <= 0) {
    player.volume = 0;
    return;
  }

  const stepIntervalMs = Math.max(30, Math.round(RESUME_FADE_DURATION_MS / RESUME_FADE_STEPS));
  let step = 1;
  player.volume = targetVolume / RESUME_FADE_STEPS;

  fadeTimer = setInterval(() => {
    if (!musicPlayer || musicPlayer !== player || !shouldMusicPlayNow()) {
      stopVolumeFade();
      return;
    }

    const liveTargetVolume = getTargetMusicVolume();
    step += 1;
    if (step >= RESUME_FADE_STEPS) {
      player.volume = liveTargetVolume;
      stopVolumeFade();
      return;
    }

    player.volume = (liveTargetVolume * step) / RESUME_FADE_STEPS;
  }, stepIntervalMs);
}

function waitForMusicLoaded(player: AudioPlayer, timeoutMs = 4000): Promise<void> {
  if (player.isLoaded) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      subscription.remove();
      resolve();
    };

    const subscription = player.addListener('playbackStatusUpdate', (status) => {
      if (status.isLoaded) {
        finish();
      }
    });

    const timer = setTimeout(finish, timeoutMs);

    if (player.isLoaded) {
      finish();
    }
  });
}

function attachLifecycleListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  AppState.addEventListener('change', () => {
    void syncStaticMusicPlayback();
  });

  useSettingsStore.subscribe((state, prevState) => {
    if (
      state.isMusicPlaying !== prevState.isMusicPlaying ||
      state.musicEnabled !== prevState.musicEnabled
    ) {
      void syncStaticMusicPlayback();
      return;
    }

    if (state.musicVolume !== prevState.musicVolume) {
      if (state.musicVolume <= 0 || prevState.musicVolume <= 0) {
        void syncStaticMusicPlayback();
      } else if (musicPlayer && musicPlayer.playing && shouldMusicPlayNow()) {
        stopVolumeFade();
        musicPlayer.volume = getTargetMusicVolume();
      }
    }
  });
}

async function ensureMusicPlayerReady(): Promise<AudioPlayer | null> {
  attachLifecycleListeners();

  if (musicPlayer) {
    return musicPlayer;
  }

  if (!initPromise) {
    initPromise = (async () => {
      try {
        await initAudioMode();
        await Asset.loadAsync(SOUND_STATIC_BACKGROUND_MUSIC).catch(() => {});
        await preload(SOUND_STATIC_BACKGROUND_MUSIC).catch(() => {});

        const player = createAudioPlayer(SOUND_STATIC_BACKGROUND_MUSIC, {
          keepAudioSessionActive: true,
          updateInterval: 500,
        });
        player.loop = true;
        player.muted = false;
        player.volume = getTargetMusicVolume();

        await waitForMusicLoaded(player, 4000);
        musicPlayer = player;
        return player;
      } catch (e) {
        console.warn('[MusicManager] Failed to initialize static background music:', e);
        return null;
      } finally {
        initPromise = null;
      }
    })();
  }

  return initPromise;
}

/**
 * Pauses the static background music immediately while preserving its playback position.
 */
export function pauseStaticBackgroundMusic(): void {
  stopVolumeFade();
  if (!musicPlayer) return;

  try {
    if (Number.isFinite(musicPlayer.currentTime) && musicPlayer.currentTime > 0) {
      savedResumePositionSec = musicPlayer.currentTime;
    }
    if (musicPlayer.playing) {
      musicPlayer.pause();
    }
  } catch (e) {
    console.warn('[MusicManager] Failed to pause static background music:', e);
  }
}

/**
 * Synchronizes playback with the active route, app foreground state, and `isMusicPlaying` setting.
 */
export async function syncStaticMusicPlayback(): Promise<void> {
  if (!shouldMusicPlayNow()) {
    pauseStaticBackgroundMusic();
    return;
  }

  const player = await ensureMusicPlayerReady();
  if (!player || !shouldMusicPlayNow()) {
    pauseStaticBackgroundMusic();
    return;
  }

  const targetVolume = getTargetMusicVolume();
  if (player.playing) {
    if (Math.abs(player.volume - targetVolume) > 0.002 && !fadeTimer) {
      player.volume = targetVolume;
    }
    return;
  }

  try {
    player.loop = true;
    player.muted = false;

    // Restore saved timestamp only if the native player dropped back near 0 after a pause.
    const currentPos = Number.isFinite(player.currentTime) ? player.currentTime : 0;
    if (savedResumePositionSec > 0.1 && currentPos < 0.05) {
      const duration =
        Number.isFinite(player.duration) && player.duration > 0 ? player.duration : 0;
      const targetPos = duration > 0 ? savedResumePositionSec % duration : savedResumePositionSec;
      await player.seekTo(targetPos);
      if (!shouldMusicPlayNow()) {
        return;
      }
    }

    fadeInMusicVolume(player);
    player.play();
  } catch (e) {
    stopVolumeFade();
    console.warn('[MusicManager] Failed to resume static background music:', e);
  }
}

/**
 * Updates the active Expo Router pathname and immediately starts or pauses ambient music.
 */
export function setStaticMusicRoute(pathname: string): void {
  currentRoutePath = normalizeRoutePath(pathname);
  void syncStaticMusicPlayback();
}
