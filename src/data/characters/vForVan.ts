import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_V_FOR_VAN } from '@/constants/images';

/**
 * Letter V reward sprite sheet configuration (v-for-van-sprite.webp).
 * Sheet dimensions: 4608x4096, 9 columns x 8 rows (512x512 per cell), frames 0..65 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const vForVanCharacter: CharacterConfig = {
  id: 'v_for_van',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 8,
  defaultFps: 6.6,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_V_FOR_VAN,
      startFrame: 0,
      endFrame: 65,
      loop: false,
      fps: 10,
    },
  },
};
