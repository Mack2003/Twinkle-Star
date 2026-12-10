import { CharacterConfig } from '@/components/AnimatedSprite';
import { SPRITE_Q_FOR_QUEEN } from '@/constants/images';

/**
 * Letter Q reward sprite sheet configuration (q-for-queen-sprite.webp).
 * Sheet dimensions: 4096x4096, 8 columns x 8 rows (512x512 per cell), frames 0..62 active.
 * `fps` is customizable; `learn-abcd.tsx` dynamically syncs the paired reward audio playback rate
 * so audio and animation cover one single trip together.
 */
export const qForQueenCharacter: CharacterConfig = {
  id: 'q_for_queen',
  defaultDisplayWidth: 512,
  defaultDisplayHeight: 512,
  defaultColumns: 8,
  defaultRows: 8,
  defaultFps: 6.3,
  defaultFrameWidth: 512,
  defaultFrameHeight: 512,
  animations: {
    celebrate: {
      source: SPRITE_Q_FOR_QUEEN,
      startFrame: 0,
      endFrame: 62,
      loop: false,
      fps: 10,
    },
  },
};
