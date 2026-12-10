import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_W_FOR_WATERMELON } from '@/constants/images';

/**
 * Letter W reward sprite sheet configuration (w-for-watermelon-sprite.webp).
 * Sheet dimensions: 4608x4608, 9 columns x 9 rows (512x512 per cell), frames 0..77 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const wForWatermelonCharacter: CharacterConfig = {
  id: 'w_for_watermelon',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 9,
  defaultFps: 7.8,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_W_FOR_WATERMELON,
      startFrame: 0,
      endFrame: 77,
      loop: false,
      fps: 11,
    },
  },
};
