import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_BABY_COW } from '@/constants/images';

/**
 * Baby Cow sprite sheet character configuration mapped from `baby-cow.json`.
 * Sheet dimensions: 6144x5632, 12 columns x 11 rows, 512x512 per cell at 12 FPS.
 */
export const babyCowCharacter: CharacterConfig = {
  id: 'baby_cow',
  defaultDisplayWidth: 210,
  defaultDisplayHeight: 210,
  defaultColumns: 12,
  defaultRows: 11,
  defaultFps: 12,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    // 000..034 (35 frames): initial leaning animation
    leaning: {
      source: SPRITE_BABY_COW,
      startFrame: 0,
      endFrame: 38,
      loop: false,
      fps: 12,
    },
    // 035..060 (26 frames): getting-up transition played on Save & Continue
    gettingup: {
      source: SPRITE_BABY_COW,
      startFrame: 39,
      endFrame: 70,
      loop: false,
      fps: 12,
    },
    // 061..121 (61 frames): sitting idle loop
    idle: {
      source: SPRITE_BABY_COW,
      startFrame: 71,
      endFrame: 141,
      loop: true,
      fps: 12,
    },
  },
};
