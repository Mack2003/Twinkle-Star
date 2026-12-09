import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_G_FOR_GRAPE } from '@/constants/images';

/**
 * Letter G ("G for Grape") reward sprite sheet configuration.
 * Sheet dimensions: 4096x4096, 8 columns x 8 rows (512x512 per cell), frames 0..57 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const gForGrapeCharacter: CharacterConfig = {
  id: 'g_for_grape',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 8,
  defaultFps: 5.8,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_G_FOR_GRAPE,
      startFrame: 0,
      endFrame: 57,
      loop: false,
      fps: 10,
    },
  },
};
