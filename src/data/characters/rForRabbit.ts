import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_R_FOR_RABBIT } from '@/constants/images';

/**
 * Letter R reward sprite sheet configuration (r-for-rabbit-sprite.webp).
 * Sheet dimensions: 4608x4096, 9 columns x 8 rows (512x512 per cell), frames 0..66 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const rForRabbitCharacter: CharacterConfig = {
  id: 'r_for_rabbit',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 8,
  defaultFps: 11.2,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_R_FOR_RABBIT,
      startFrame: 0,
      endFrame: 66,
      loop: false,
      fps: 11.2,
    },
  },
};
