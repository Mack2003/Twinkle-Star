import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

import { SOUND_CHILDREN_YEAH_SOUND_ONWINE } from '@/constants/sound-effects';
import { useSettingsStore } from '@/store/settingsStore';
import { isSpeechActive } from '@/utils/speech';

/**
 * Initializes the native audio session for the application.
 * Game industry standard:
 * - playsInSilentMode: true (games always respect in-game audio settings over the ringer switch)
 * - interruptionMode: 'mixWithOthers' (tells Android/iOS NOT to duck, mute, or cut off other concurrent audio streams like TTS)
 * - shouldPlayInBackground: false (game sounds should not keep playing when app is minimized)
 */
export async function initAudioMode() {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
    });
  } catch (e) {
    console.warn('[audioControl] Failed to setAudioModeAsync:', e);
  }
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
  click: require('@/assets/audio/tap-sound.mp3'),
  tap: require('@/assets/audio/tap-sound.mp3'),
  wrong: null,
};

// Pre-create the audio player for tap sounds to ensure zero-latency playback
let tapPlayer: AudioPlayer | null = null;
try {
  tapPlayer = createAudioPlayer(require('@/assets/audio/tap-sound.mp3'));
} catch (e) {
  console.warn('Could not load tap sound asset:', e);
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

  if ((soundEnabled || force) && tapPlayer) {
    try {
      tapPlayer.volume = getCalibratedSfxVolume('tap');
      tapPlayer.seekTo(0);
      tapPlayer.play();
    } catch (e) {
      console.warn('Failed to play tap sound', e);
    }
  }
}

// Cache for audio players so we don't recreate them every time
const playerCache: Record<string | number, AudioPlayer> = {};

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
    // If not cached, create it
    if (!playerCache[resolvedSource]) {
      playerCache[resolvedSource] = createAudioPlayer(resolvedSource);
    }

    const player = playerCache[resolvedSource];
    player.volume = getCalibratedSfxVolume(soundKey || resolvedSource);
    player.seekTo(0);
    player.play();
  } catch (e) {
    console.error(
      '[audioControl] Failed to execute the given sound effect. Ensure the file is an executable sound format.',
      e,
    );
  }
}
