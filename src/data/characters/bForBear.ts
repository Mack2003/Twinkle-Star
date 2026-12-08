import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_B_FOR_BEAR } from '@/constants/images';

/**
 * Letter B ("B for Bear") reward sprite sheet configuration.
 * Sheet dimensions: 4096x3584, 8 columns x 7 rows (512x512 per cell), frames 0..49 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const bForBearCharacter: CharacterConfig = {
  id: 'b_for_bear',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 7,
  defaultFps: 5.1,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_B_FOR_BEAR,
      startFrame: 0,
      endFrame: 49,
      loop: false,
      fps: 5.1,
    },
  },
};
