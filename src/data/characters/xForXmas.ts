import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_X_FOR_XMAS } from '@/constants/images';

/**
 * Letter X reward sprite sheet configuration (x-for-xmas-sprite.webp).
 * Sheet dimensions: 4608x4608, 9 columns x 9 rows (512x512 per cell), frames 0..78 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const xForXmasCharacter: CharacterConfig = {
  id: 'x_for_xmas',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 9,
  defaultFps: 7.9,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_X_FOR_XMAS,
      startFrame: 0,
      endFrame: 78,
      loop: false,
      fps: 12,
    },
  },
};
