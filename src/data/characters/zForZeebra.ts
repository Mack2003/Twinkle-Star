import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_Z_FOR_ZEEBRA } from '@/constants/images';

/**
 * Letter Z reward sprite sheet configuration (z-for-zeebra-sprite.webp).
 * Sheet dimensions: 4608x4608, 9 columns x 9 rows (512x512 per cell), frames 0..76 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const zForZeebraCharacter: CharacterConfig = {
  id: 'z_for_zeebra',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 9,
  defaultRows: 9,
  defaultFps: 7.7,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_Z_FOR_ZEEBRA,
      startFrame: 0,
      endFrame: 76,
      loop: false,
      fps: 12,
    },
  },
};
