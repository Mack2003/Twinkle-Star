import { CharacterConfig, SpriteAnimationConfig } from '@/components/AnimatedSprite';
import { SPRITE_SPEAK_LISTEN } from '@/constants/images';

/**
 * Grid specification from `speak-listen-sprite.webp` (`4608x4608`, 9x9 cells of 512x512).
 */
export const SPEAK_LISTEN_GRID = {
  columns: 9,
  rows: 9,
  frameWidth: 512,
  frameHeight: 512,
  defaultFps: 12,
} as const;

/**
 * Built-in animation slices in `speak-listen-sprite.webp`.
 * Extend this registry (or use `createSpeakListenCharacter`) when adding new action clips.
 */
export const SPEAK_LISTEN_ANIMATIONS = {
  // 000..036 (37 frames): prompt child to speak into microphone
  speak: {
    source: SPRITE_SPEAK_LISTEN,
    startFrame: 0,
    endFrame: 36,
    loop: true,
    fps: 12,
  },
  // 037..076 (40 frames): listen to the spoken letter/word audio
  listen: {
    source: SPRITE_SPEAK_LISTEN,
    startFrame: 37,
    endFrame: 76,
    loop: true,
    fps: 12,
  },
} satisfies Record<string, SpriteAnimationConfig>;

export type SpeakListenAnimationName = keyof typeof SPEAK_LISTEN_ANIMATIONS;

/**
 * Builds an extensible CharacterConfig based on the universal Speak & Listen sprite sheet.
 */
export function createSpeakListenCharacter<
  TExtra extends Record<string, SpriteAnimationConfig> = Record<string, never>,
>(extraAnimations?: TExtra, id = 'speak_listen'): CharacterConfig {
  return {
    id,
    defaultDisplayWidth: 64,
    defaultDisplayHeight: 64,
    defaultColumns: SPEAK_LISTEN_GRID.columns,
    defaultRows: SPEAK_LISTEN_GRID.rows,
    defaultFps: SPEAK_LISTEN_GRID.defaultFps,
    defaultFrameWidth: SPEAK_LISTEN_GRID.frameWidth,
    defaultFrameHeight: SPEAK_LISTEN_GRID.frameHeight,
    animations: {
      ...SPEAK_LISTEN_ANIMATIONS,
      ...(extraAnimations ?? {}),
    },
  };
}

export const speakListenCharacter: CharacterConfig = createSpeakListenCharacter();
