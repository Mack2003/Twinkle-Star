import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_O_FOR_OWL } from '@/constants/images';

/**
 * Letter O reward sprite sheet configuration (o-for-owl-sprite.webp).
 * Sheet dimensions: 4096x3584, 8 columns x 7 rows (512x512 per cell), frames 0..54 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const oForOwlCharacter: CharacterConfig = {
  id: 'o_for_owl',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 7,
  defaultFps: 5.5,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_O_FOR_OWL,
      startFrame: 0,
      endFrame: 54,
      loop: false,
      fps: 10,
    },
  },
};
