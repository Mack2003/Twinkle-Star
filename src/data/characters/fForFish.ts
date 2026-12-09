import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_F_FOR_FISH } from '@/constants/images';

/**
 * Letter F ("F for Fish") reward sprite sheet configuration.
 * Sheet dimensions: 4096x3584, 8 columns x 7 rows (512x512 per cell), frames 0..54 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const fForFishCharacter: CharacterConfig = {
  id: 'f_for_fish',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 7,
  defaultFps: 5.5,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_F_FOR_FISH,
      startFrame: 0,
      endFrame: 54,
      loop: false,
      fps: 5.5,
    },
  },
};
