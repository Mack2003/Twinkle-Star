import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_A_FOR_APPLE } from '@/constants/images';

/**
 * Letter A ("A for Apple") reward sprite sheet configuration.
 * Sheet dimensions: 4096x3584, 8 columns x 7 rows (512x512 per cell), frames 0..50 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const aForAppleCharacter: CharacterConfig = {
  id: 'a_for_apple',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 7,
  defaultFps: 5.1,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_A_FOR_APPLE,
      startFrame: 0,
      endFrame: 50,
      loop: false,
      fps: 8,
    },
  },
};
