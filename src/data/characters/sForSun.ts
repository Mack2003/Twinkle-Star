import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_S_FOR_SUN } from '@/constants/images';

/**
 * Letter S reward sprite sheet configuration (s-for-sun-sprite.webp).
 * Sheet dimensions: 4608x4096, 9 columns x 8 rows (512x512 per cell), frames 0..71 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const sForSunCharacter: CharacterConfig = {
  id: 's_for_sun',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 8,
  defaultFps: 7.2,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_S_FOR_SUN,
      startFrame: 0,
      endFrame: 71,
      loop: false,
      fps: 13,
    },
  },
};
