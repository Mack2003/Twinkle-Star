import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_U_FOR_UBMRELLA } from '@/constants/images';

/**
 * Letter U reward sprite sheet configuration (u-for-ubmrella-sprite.webp).
 * Sheet dimensions: 4608x4096, 9 columns x 8 rows (512x512 per cell), frames 0..66 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const uForUbmrellaCharacter: CharacterConfig = {
  id: 'u_for_ubmrella',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 8,
  defaultFps: 6.7,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_U_FOR_UBMRELLA,
      startFrame: 0,
      endFrame: 66,
      loop: false,
      fps: 11,
    },
  },
};
