import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_I_FOR_ICEREEM } from '@/constants/images';

/**
 * Letter I reward sprite sheet configuration (i-for-icereem-sprite.webp).
 * Sheet dimensions: 4608x4096, 9 columns x 8 rows (512x512 per cell), frames 0..70 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const iForIcereemCharacter: CharacterConfig = {
  id: 'i_for_icereem',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 8,
  defaultFps: 7.1,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_I_FOR_ICEREEM,
      startFrame: 0,
      endFrame: 70,
      loop: false,
      fps: 10,
    },
  },
};
