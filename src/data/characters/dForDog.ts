import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_D_FOR_DOG } from '@/constants/images';

/**
 * Letter D ("D for Dog") reward sprite sheet configuration.
 * Sheet dimensions: 3584x3584, 7 columns x 7 rows (512x512 per cell), frames 0..44 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const dForDogCharacter: CharacterConfig = {
  id: 'd_for_dog',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 7,
  defaultRows: 7,
  defaultFps: 4.5,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_D_FOR_DOG,
      startFrame: 0,
      endFrame: 44,
      loop: false,
      fps: 6,
    },
  },
};
