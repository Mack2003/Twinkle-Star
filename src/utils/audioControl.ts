import { AppState, Platform } from 'react-native';

import { Asset } from 'expo-asset';
import { AudioPlayer, createAudioPlayer, preload, setAudioModeAsync } from 'expo-audio';

import {
  SOUND_A_FOR_APPLE,
  SOUND_B_FOR_BEAR,
  SOUND_C_FOR_CAT,
  SOUND_D_FOR_DOG,
  SOUND_E_FOR_ELEPHANT,
  SOUND_F_FOR_FISH,
  SOUND_G_FOR_GRAPE,
  SOUND_H_FOR_HOUSE,
  SOUND_I_FOR_ICEREEM,
  SOUND_J_FOR_JUG,
  SOUND_L_FOR_LION,
  SOUND_M_FOR_MANGO,
  SOUND_N_FOR_NEST,
  SOUND_O_FOR_OWL,
  SOUND_P_FOR_PARROT,
  SOUND_Q_FOR_QUEEN,
  SOUND_R_FOR_RABBIT,
  SOUND_S_FOR_SUN,
  SOUND_T_FOR_TIGER,
  SOUND_V_FOR_VAN,
  SOUND_W_FOR_WATERMELON,
  SOUND_X_FOR_XMAS,
  SOUND_Y_FOR_YAK,
  SOUND_Z_FOR_ZEEBRA,
  SOUND_U_FOR_UBMRELLA,
  SOUND_CHILDREN_YEAH_SOUND_ONWINE,
  SOUND_SILENCE_KEEPALIVE,
  SOUND_TAP,
} from '@/constants/sound-effects';
import { useSettingsStore } from '@/store/settingsStore';
import { isSpeechActive } from '@/utils/speech';

let audioModePromise: Promise<void> | null = null;

/**
 * Initializes the native audio session for the application.
 * Game industry standard:
 * - playsInSilentMode: true (games always respect in-game audio settings over the ringer switch)
 * - interruptionMode: 'mixWithOthers' (tells Android/iOS NOT to duck, mute, or cut off other concurrent audio streams like TTS)
 * - shouldPlayInBackground: false (game sounds should not keep playing when app is minimized)
 */
export function initAudioMode(): Promise<void> {
  if (!audioModePromise) {
    audioModePromise = setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
    }).catch((e) => {
      audioModePromise = null;
      console.warn('[audioControl] Failed to setAudioModeAsync:', e);
    });
  }
  return audioModePromise;
}

/**
 * Game Industry Asset Gain Staging (Volume Normalization).
 * Raw audio files from different sound libraries have wildly differing master levels (LUFS / dBFS).
 * Loud celebratory crowd cheering is mastered at ~0 dBFS peak; it must be calibrated
 * down so it blends pleasantly rather than deafening children or masking speech.
 */
export const ASSET_GAIN_CALIBRATION: Record<string, number> = {
  win: 0.38, // Children cheer: high RMS crowd recording, calibrated to ~38% so it blends cheerfully without deafening
  tap: 0.4, // UI tap: soft tactile click
  click: 0.4, // Button click
  wrong: 0.5, // Error feedback
};

export type DefaultSoundEffect = 'win' | 'think' | 'click' | 'tap' | 'wrong';

const defaultSounds: Record<DefaultSoundEffect, any> = {
  win: SOUND_CHILDREN_YEAH_SOUND_ONWINE,
  think: null,
  click: SOUND_TAP,
  tap: SOUND_TAP,
  wrong: null,
};

// Cache for audio players so we don't recreate them every time
const playerCache: Record<string | number, AudioPlayer> = {};
const restartingPlayers = new WeakSet<AudioPlayer>();
const primedPlayers = new WeakSet<AudioPlayer>();

let keepAlivePlayer: AudioPlayer | null = null;
let keepAliveListenersAttached = false;

function syncKeepAliveState() {
  if (!keepAlivePlayer) return;
  const { soundEnabled } = useSettingsStore.getState();
  const isForeground = AppState.currentState === 'active';

  if (soundEnabled && isForeground) {
    if (!keepAlivePlayer.playing) {
      keepAlivePlayer.play();
    }
  } else if (keepAlivePlayer.playing) {
    keepAlivePlayer.pause();
  }
}

/**
 * Keeps the native AudioFlinger/AudioTrack mixer open while the app is foregrounded
 * using an inaudible zero-amplitude PCM loop. Without an active audio stream, Android's
 * Audio HAL enters standby after ~3s of silence and swallows the first ~200ms of short UI taps.
 */
async function startAudioKeepAlive(): Promise<void> {
  if (Platform.OS === 'web') return;

  try {
    if (!keepAlivePlayer) {
      await Asset.loadAsync(SOUND_SILENCE_KEEPALIVE).catch(() => {});
      await preload(SOUND_SILENCE_KEEPALIVE).catch(() => {});

      const player = createAudioPlayer(SOUND_SILENCE_KEEPALIVE, {
        keepAudioSessionActive: true,
        updateInterval: 1000,
      });
      player.loop = true;
      player.volume = 0.01;
      await waitForPlayerLoaded(player, 2000);
      keepAlivePlayer = player;
    }

    if (!keepAliveListenersAttached) {
      keepAliveListenersAttached = true;
      AppState.addEventListener('change', syncKeepAliveState);
      useSettingsStore.subscribe((state, prevState) => {
        if (state.soundEnabled !== prevState.soundEnabled) {
          syncKeepAliveState();
        }
      });
    }

    syncKeepAliveState();
  } catch (e) {
    console.warn('[audioControl] Failed to start audio keep-alive:', e);
  }
}

function getOrCreatePlayer(source: string | number): AudioPlayer {
  if (!playerCache[source]) {
    const player = createAudioPlayer(source, {
      keepAudioSessionActive: true,
      updateInterval: 50,
    });

    // Pause before seeking back to 0: ExoPlayer keeps playWhenReady=true at STATE_ENDED,
    // so calling seekTo(0) without pause() causes playback to restart in an infinite loop.
    player.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish && !restartingPlayers.has(player)) {
        player.pause();
        void player.seekTo(0).catch(() => {});
      }
    });

    playerCache[source] = player;
  }

  return playerCache[source];
}

function waitForPlayerLoaded(player: AudioPlayer, timeoutMs: number = 3000): Promise<void> {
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

/**
 * Performs a silent hardware warm-up (MediaCodec + AudioTrack sink) for short SFX
 * so the very first user tap after launch plays instantaneously with zero cold-start delay.
 */
async function primePlayerSilently(player: AudioPlayer, timeoutMs: number = 400): Promise<void> {
  if (primedPlayers.has(player) || !player.isLoaded) {
    return;
  }
  primedPlayers.add(player);

  player.muted = true;
  player.volume = 0;

  await new Promise<void>((resolve) => {
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      subscription.remove();
      resolve();
    };

    const subscription = player.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish) {
        finish();
      }
    });

    const timer = setTimeout(finish, timeoutMs);
    player.play();
  });

  player.pause();
  try {
    await player.seekTo(0);
  } catch {
    // Ignore seek edge errors during warmup
  }
  player.muted = false;
  player.volume = getCalibratedSfxVolume('tap');
}

/**
 * Preloads, prepares, and silently primes high-priority audio assets so first-tap SFX
 * playback is instantaneous as soon as the splash screen hides and after idle pauses.
 */
export async function preloadAudioAssets(sources: (string | number)[]): Promise<void> {
  await initAudioMode();

  const uniqueSources = Array.from(new Set(sources.filter(Boolean)));
  if (uniqueSources.length === 0) return;

  const localAssetIds = uniqueSources.filter((src): src is number => typeof src === 'number');
  if (localAssetIds.length > 0) {
    await Promise.allSettled(localAssetIds.map((id) => Asset.loadAsync(id)));
  }

  await Promise.all([
    startAudioKeepAlive(),
    ...uniqueSources.map(async (source) => {
      try {
        await preload(source);
      } catch (e) {
        console.warn('[audioControl] Failed to preload audio source:', e);
      }

      try {
        const player = getOrCreatePlayer(source);
        await waitForPlayerLoaded(player);
        // Silently warm up short UI tap SFX so decoder & AudioTrack are already open
        if (source === SOUND_TAP) {
          await primePlayerSilently(player);
        } else {
          player.volume = getCalibratedSfxVolume(source);
        }
      } catch (e) {
        console.warn('[audioControl] Failed to warm up audio player:', e);
      }
    }),
  ]);
}

async function playPreparedPlayer(player: AudioPlayer, volume: number): Promise<void> {
  if (player.muted) {
    player.muted = false;
  }
  if (Math.abs(player.volume - volume) > 0.005) {
    player.volume = volume;
  }

  // Fast path: already paused and parked at 0, trigger native playback synchronously
  if (!player.playing && player.currentTime <= 0.01) {
    player.play();
    return;
  }

  // Rapid re-tap path: pause and seekTo(0) before play() so seek does not race playback
  restartingPlayers.add(player);
  try {
    player.pause();
    await player.seekTo(0);
  } catch {
    // Proceed to play even if seek fails on an edge frame
  } finally {
    restartingPlayers.delete(player);
  }
  player.play();
}

/**
 * Calculates effective SFX volume based on:
 * 1. User setting (soundEnabled, sfxVolume)
 * 2. Asset gain staging calibration
 * 3. Voice ducking (if narrator/TTS is currently speaking, duck SFX by 50%)
 */
export function getCalibratedSfxVolume(sourceKey?: string | any): number {
  const { soundEnabled, sfxVolume = 0.8 } = useSettingsStore.getState();
  if (!soundEnabled) return 0;

  // Determine asset baseline calibration
  let calibration = 0.5;
  if (typeof sourceKey === 'string' && ASSET_GAIN_CALIBRATION[sourceKey] !== undefined) {
    calibration = ASSET_GAIN_CALIBRATION[sourceKey];
  } else if (sourceKey === SOUND_CHILDREN_YEAH_SOUND_ONWINE) {
    calibration = ASSET_GAIN_CALIBRATION.win;
  } else if (
    sourceKey === SOUND_A_FOR_APPLE ||
    sourceKey === SOUND_B_FOR_BEAR ||
    sourceKey === SOUND_C_FOR_CAT ||
    sourceKey === SOUND_D_FOR_DOG ||
    sourceKey === SOUND_E_FOR_ELEPHANT ||
    sourceKey === SOUND_F_FOR_FISH ||
    sourceKey === SOUND_G_FOR_GRAPE ||
    sourceKey === SOUND_H_FOR_HOUSE ||
    sourceKey === SOUND_I_FOR_ICEREEM ||
    sourceKey === SOUND_J_FOR_JUG ||
    sourceKey === SOUND_L_FOR_LION ||
    sourceKey === SOUND_M_FOR_MANGO ||
    sourceKey === SOUND_N_FOR_NEST ||
    sourceKey === SOUND_O_FOR_OWL ||
    sourceKey === SOUND_P_FOR_PARROT ||
    sourceKey === SOUND_Q_FOR_QUEEN ||
    sourceKey === SOUND_R_FOR_RABBIT ||
    sourceKey === SOUND_S_FOR_SUN ||
    sourceKey === SOUND_T_FOR_TIGER ||
    sourceKey === SOUND_V_FOR_VAN ||
    sourceKey === SOUND_W_FOR_WATERMELON ||
    sourceKey === SOUND_X_FOR_XMAS ||
    sourceKey === SOUND_Y_FOR_YAK ||
    sourceKey === SOUND_Z_FOR_ZEEBRA ||
    sourceKey === SOUND_U_FOR_UBMRELLA
  ) {
    calibration = 0.85;
  } else if (sourceKey === SOUND_TAP) {
    calibration = ASSET_GAIN_CALIBRATION.tap;
  }

  // Game industry ducking: If speech/dialogue is actively speaking, duck SFX further by 50%
  // so the player always hears voice lines with crystal clarity.
  const speechDuckingFactor = isSpeechActive() ? 0.5 : 1.0;

  return Math.max(0.0, Math.min(1.0, sfxVolume * calibration * speechDuckingFactor));
}

/**
 * Triggers just the tap sound independently
 */
export function playSound(force: boolean = false) {
  const { soundEnabled } = useSettingsStore.getState();

  if (soundEnabled || force) {
    try {
      const player = getOrCreatePlayer(SOUND_TAP);
      void playPreparedPlayer(player, getCalibratedSfxVolume('tap'));
    } catch (e) {
      console.warn('Failed to play tap sound', e);
    }
  }
}

/**
 * Universal sound effect player with game-industry gain staging and priority mixing.
 * @param source Either a string key for a default sound (e.g. 'win') or a local file via require().
 * @param force If true, bypasses the user's sound settings.
 */
export function playSoundEffect(source: DefaultSoundEffect | any, force: boolean = false) {
  const { soundEnabled } = useSettingsStore.getState();

  if (!soundEnabled && !force) {
    return;
  }

  // Resolve source if it's a default key
  let resolvedSource = source;
  const soundKey = typeof source === 'string' ? source : undefined;
  if (typeof source === 'string' && defaultSounds[source as DefaultSoundEffect] !== undefined) {
    resolvedSource = defaultSounds[source as DefaultSoundEffect];
  }

  if (!resolvedSource) {
    return;
  }

  try {
    const player = getOrCreatePlayer(resolvedSource);
    void playPreparedPlayer(player, getCalibratedSfxVolume(soundKey || resolvedSource));
  } catch (e) {
    console.error(
      '[audioControl] Failed to execute the given sound effect. Ensure the file is an executable sound format.',
      e,
    );
  }
}

/**
 * Stops and rewinds a previously played sound effect immediately if it is loaded in cache.
 */
export function stopSoundEffect(source: DefaultSoundEffect | any): void {
  let resolvedSource = source;
  if (typeof source === 'string' && defaultSounds[source as DefaultSoundEffect] !== undefined) {
    resolvedSource = defaultSounds[source as DefaultSoundEffect];
  }
  if (!resolvedSource) return;

  const player = playerCache[resolvedSource];
  if (!player) return;

  restartingPlayers.add(player);
  try {
    player.pause();
    player.setPlaybackRate(1.0);
    void player.seekTo(0).catch(() => {});
  } catch {
    // Ignore stop errors
  } finally {
    restartingPlayers.delete(player);
  }
}

export interface SyncedAudioSession {
  /** Final synchronized trip duration in seconds */
  effectiveDurationSec: number;
  /** Starts pre-positioned audio playback synchronously alongside the visual animation */
  start: () => void;
  /** Stops and cleans up listeners/timers if skipped or unmounted early */
  cancel: () => void;
}

/**
 * Prepares a sound/voice asset ahead of playback, stretches or compresses its playback rate
 * (within native pitch-corrected limits) to match `targetDurationSec` for a single trip,
 * and returns a synchronous `start()` handle so audio and sprite animations launch together.
 */
export async function prepareSyncedAudioPlayback(
  source: DefaultSoundEffect | any,
  targetDurationSec: number,
  onFinish?: () => void,
): Promise<SyncedAudioSession> {
  const { soundEnabled } = useSettingsStore.getState();

  let resolvedSource = source;
  const soundKey = typeof source === 'string' ? source : undefined;
  if (typeof source === 'string' && defaultSounds[source as DefaultSoundEffect] !== undefined) {
    resolvedSource = defaultSounds[source as DefaultSoundEffect];
  }

  if (!soundEnabled || !resolvedSource) {
    return {
      effectiveDurationSec: targetDurationSec,
      start: () => {
        onFinish?.();
      },
      cancel: () => {},
    };
  }

  try {
    await initAudioMode();
    const player = getOrCreatePlayer(resolvedSource);
    await waitForPlayerLoaded(player, 3000);

    restartingPlayers.add(player);
    try {
      player.pause();
      await player.seekTo(0);
    } catch {
      // Proceed even if seekTo throws on an edge frame
    } finally {
      restartingPlayers.delete(player);
    }

    const rawDurationSec =
      Number.isFinite(player.duration) && player.duration > 0 ? player.duration : targetDurationSec;
    const rawRate = targetDurationSec > 0 ? rawDurationSec / targetDurationSec : 1.0;
    const clampedRate = Math.max(0.25, Math.min(2.0, rawRate));
    const effectiveDurationSec = clampedRate > 0 ? rawDurationSec / clampedRate : targetDurationSec;

    player.shouldCorrectPitch = true;
    player.setPlaybackRate(clampedRate, 'high');
    player.muted = false;
    player.volume = getCalibratedSfxVolume(soundKey || resolvedSource);

    let settled = false;
    let subscription: { remove: () => void } | null = null;
    let safetyTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      if (subscription) {
        subscription.remove();
        subscription = null;
      }
    };

    const finish = () => {
      if (settled) return;
      settled = true;
      cleanup();
      try {
        player.setPlaybackRate(1.0);
      } catch {
        // Ignore rate restore error
      }
      onFinish?.();
    };

    return {
      effectiveDurationSec,
      start: () => {
        if (settled) return;
        subscription = player.addListener('playbackStatusUpdate', (status) => {
          if (status.didJustFinish) {
            finish();
          }
        });
        safetyTimer = setTimeout(finish, Math.round(effectiveDurationSec * 1000) + 1200);
        player.play();
      },
      cancel: () => {
        if (settled) return;
        settled = true;
        cleanup();
        restartingPlayers.add(player);
        try {
          player.pause();
          player.setPlaybackRate(1.0);
          void player.seekTo(0).catch(() => {});
        } catch {
          // Ignore cancel errors
        } finally {
          restartingPlayers.delete(player);
        }
      },
    };
  } catch (e) {
    console.warn('[audioControl] Failed to prepare synced audio playback:', e);
    return {
      effectiveDurationSec: targetDurationSec,
      start: () => {
        onFinish?.();
      },
      cancel: () => {},
    };
  }
}
