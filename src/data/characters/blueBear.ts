import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE } from '@/constants/images';

export const blueBearCharacter: CharacterConfig = {
  id: 'blue_bear',
  defaultDisplayWidth: 150,
  defaultDisplayHeight: 150,
  defaultColumns: 4,
  defaultRows: 18,
  defaultFps: 15,
  animations: {
    markingLatterOnBoard: {
      source: SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE,
      startFrame: 0,
      endFrame: 70, // Skips the empty 72nd frame!
      loop: true,
      frameHeight: 702,
      frameWidth: 702,
    },
    idle: {
      source: SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE,
      startFrame: 71,
      endFrame: 89,
      loop: true,
      frameHeight: 702,
      frameWidth: 702,
      fps: 10,
    },
  },
};
