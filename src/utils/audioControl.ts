import { createAudioPlayer, AudioPlayer } from 'expo-audio';

import { SOUND_CHILDREN_YEAH_SOUND_ONWINE } from '@/constants/sound-effects';
import { useSettingsStore } from '@/store/settingsStore';

// Pre-create the audio player for tap sounds to ensure zero-latency playback
let tapPlayer: AudioPlayer | null = null;
try {
  tapPlayer = createAudioPlayer(require('@/assets/audio/tap-sound.mp3'));
} catch (e) {
  console.warn('Could not load tap sound asset:', e);
}

/**
 * Triggers just the tap sound independently
 */
export function playSound(force: boolean = false) {
  const { soundEnabled } = useSettingsStore.getState();

  if ((soundEnabled || force) && tapPlayer) {
    try {
      tapPlayer.seekTo(0);
      tapPlayer.play();
    } catch (e) {
      console.warn('Failed to play tap sound', e);
    }
  }
}

export type DefaultSoundEffect = 'win' | 'think';

const defaultSounds: Record<DefaultSoundEffect, any> = {
  win: SOUND_CHILDREN_YEAH_SOUND_ONWINE,
  think: null, // Add more defaults here as you get them!
};

// Cache for audio players so we don't recreate them every time
const playerCache: Record<string | number, AudioPlayer> = {};

/**
 * Universal sound effect player.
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
  if (typeof source === 'string' && defaultSounds[source as DefaultSoundEffect] !== undefined) {
    resolvedSource = defaultSounds[source as DefaultSoundEffect];
  }

  if (!resolvedSource) {
    console.warn(`[audioControl] Sound effect source not found or invalid: ${source}`);
    return;
  }

  try {
    // If not cached, create it
    if (!playerCache[resolvedSource]) {
      playerCache[resolvedSource] = createAudioPlayer(resolvedSource);
    }

    const player = playerCache[resolvedSource];
    player.seekTo(0);
    player.play();
  } catch (e) {
    console.error(
      '[audioControl] Failed to execute the given sound effect. Ensure the file is an executable sound format.',
      e,
    );
  }
}
