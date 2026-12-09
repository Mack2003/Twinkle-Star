import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_C_FOR_CAT } from '@/constants/images';

/**
 * Letter C ("C for Cat") reward sprite sheet configuration.
 * Sheet dimensions: 3584x3584, 7 columns x 7 rows (512x512 per cell), frames 0..47 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const cForCatCharacter: CharacterConfig = {
  id: 'c_for_cat',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 7,
  defaultRows: 7,
  defaultFps: 4.8,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_C_FOR_CAT,
      startFrame: 0,
      endFrame: 47,
      loop: false,
      fps: 6,
    },
  },
};
