import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_H_FOR_HOUSE } from '@/constants/images';

/**
 * Letter H reward sprite sheet configuration (h-for-house-sprite.webp).
 * Sheet dimensions: 4096x4096, 8 columns x 8 rows (512x512 per cell), frames 0..62 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const hForHouseCharacter: CharacterConfig = {
  id: 'h_for_house',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 8,
  defaultFps: 6.3,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_H_FOR_HOUSE,
      startFrame: 0,
      endFrame: 62,
      loop: false,
      fps: 10,
    },
  },
};
