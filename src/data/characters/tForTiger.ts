import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_T_FOR_TIGER } from '@/constants/images';

/**
 * Letter T reward sprite sheet configuration (t-for-tiger-sprite.webp).
 * Sheet dimensions: 4096x4096, 8 columns x 8 rows (512x512 per cell), frames 0..60 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const tForTigerCharacter: CharacterConfig = {
  id: 't_for_tiger',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 8,
  defaultFps: 7.7,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_T_FOR_TIGER,
      startFrame: 0,
      endFrame: 60,
      loop: false,
      fps: 7.7,
    },
  },
};
