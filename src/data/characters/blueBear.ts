import { CharacterConfig } from '@/components/AnimatedSprite';

export const blueBearCharacter: CharacterConfig = {
  id: 'blue_bear',
  defaultDisplayWidth: 150,
  defaultDisplayHeight: 150,
  defaultColumns: 4,
  defaultRows: 18,
  defaultFps: 15,
  animations: {
    markingLatterOnBoard: {
      source: require('@assets/sprites/blue-taddy-bear-animation-sprite.png'),
      startFrame: 0,
      endFrame: 70, // Skips the empty 72nd frame!
      loop: true,
      frameHeight: 1080,
      frameWidth: 1080,
    },
    idle: {
      source: require('@assets/sprites/blue-taddy-bear-animation-sprite.png'),
      startFrame: 71,
      endFrame: 89,
      loop: true,
      frameHeight: 1080,
      frameWidth: 1080,
      fps: 10,
    },
  },
};
