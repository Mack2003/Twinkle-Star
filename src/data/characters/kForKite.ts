import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_K_FOR_KITE } from '@/constants/images';

/**
 * Letter K reward sprite sheet configuration (k-for-kite-sprite.webp).
 * Sheet dimensions: 4096x4096, 8 columns x 8 rows (512x512 per cell), frames 0..63 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const kForKiteCharacter: CharacterConfig = {
  id: 'k_for_kite',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 8,
  defaultFps: 12,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_K_FOR_KITE,
      startFrame: 0,
      endFrame: 63,
      loop: false,
      fps: 12,
    },
  },
};
