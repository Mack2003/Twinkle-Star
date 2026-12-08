import { Asset } from 'expo-asset';
import { AudioPlayer, createAudioPlayer, preload, setAudioModeAsync } from 'expo-audio';

import { SOUND_CHILDREN_YEAH_SOUND_ONWINE, SOUND_TAP } from '@/constants/sound-effects';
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

  const previousVolume = player.volume;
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
  player.volume = previousVolume;
}

/**
 * Preloads, prepares, and silently primes high-priority audio assets so first-tap SFX
 * playback is instantaneous as soon as the splash screen hides.
 */
export async function preloadAudioAssets(sources: (string | number)[]): Promise<void> {
  await initAudioMode();

  const uniqueSources = Array.from(new Set(sources.filter(Boolean)));
  if (uniqueSources.length === 0) return;

  const localAssetIds = uniqueSources.filter((src): src is number => typeof src === 'number');
  if (localAssetIds.length > 0) {
    await Promise.allSettled(localAssetIds.map((id) => Asset.loadAsync(id)));
  }

  await Promise.all(
    uniqueSources.map(async (source) => {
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
        }
      } catch (e) {
        console.warn('[audioControl] Failed to warm up audio player:', e);
      }
    }),
  );
}

async function playPreparedPlayer(player: AudioPlayer, volume: number): Promise<void> {
  if (player.muted) {
    player.muted = false;
  }
  player.volume = volume;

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
