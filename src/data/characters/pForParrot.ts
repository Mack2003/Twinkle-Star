import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_P_FOR_PARROT } from '@/constants/images';

/**
 * Letter P reward sprite sheet configuration (p-for-parrot-sprite.webp).
 * Sheet dimensions: 4608x4608, 9 columns x 9 rows (512x512 per cell), frames 0..79 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const pForParrotCharacter: CharacterConfig = {
  id: 'p_for_parrot',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 9,
  defaultFps: 8,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_P_FOR_PARROT,
      startFrame: 0,
      endFrame: 79,
      loop: false,
      fps: 8,
    },
  },
};
