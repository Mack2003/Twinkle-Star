import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_N_FOR_NEST } from '@/constants/images';

/**
 * Letter N reward sprite sheet configuration (n-for-nest-sprite.webp).
 * Sheet dimensions: 4608x4608, 9 columns x 9 rows (512x512 per cell), frames 0..74 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const nForNestCharacter: CharacterConfig = {
  id: 'n_for_nest',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 9,
  defaultFps: 7.5,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_N_FOR_NEST,
      startFrame: 0,
      endFrame: 74,
      loop: false,
      fps: 10,
    },
  },
};
