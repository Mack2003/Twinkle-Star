import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_E_FOR_ELEPHANT } from '@/constants/images';

/**
 * Letter E ("E for Elephant") reward sprite sheet configuration.
 * Sheet dimensions: 4096x3584, 8 columns x 7 rows (512x512 per cell), frames 0..52 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const eForElephantCharacter: CharacterConfig = {
  id: 'e_for_elephant',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 7,
  defaultFps: 10,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_E_FOR_ELEPHANT,
      startFrame: 0,
      endFrame: 52,
      loop: false,
      fps: 10,
    },
  },
};
