import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_YELLOWISH_BALLOON_SPRITESHEET } from '@/constants/images';

export const floatingBalloonCharacterConfig: CharacterConfig = {
  id: 'floatingBalloon',
  defaultDisplayWidth: 150,
  defaultDisplayHeight: 150,
  defaultColumns: 4,
  defaultRows: 6,
  defaultFps: 8,
  animations: {
    floatingYellowish: {
      source: SPRITE_YELLOWISH_BALLOON_SPRITESHEET,
      startFrame: 0,
      endFrame: 22,
      loop: true,
      frameHeight: 102,
      frameWidth: 102,
    },
  },
};
