import { SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE } from '@/constants/images';

// Placeholder images (using existing project constants where possible)
export const PLACEHOLDER_ASSETS = {
  BACKGROUND: SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE, // placeholder
  PLATFORM: SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE, // placeholder
  LETTER_BLOCK: SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE, // placeholder
  SPARKLE: SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE, // placeholder
};

// Physics Engine Tunables
export const PHYSICS = {
  GRAVITY: { x: 0, y: 1 },
  // Block properties
  BLOCK: {
    RESTITUTION: 0.5, // Bounciness
    FRICTION: 0.1,
    DENSITY: 0.05,
    SIZE: 60, // Width and height of letter blocks
  },
  // Wall boundaries
  WALL: {
    THICKNESS: 50,
  },
};

export const COLORS = {
  SLOT_EMPTY: 'rgba(255, 255, 255, 0.3)',
  SLOT_LOCKED: '#FFD700', // Gold
  SLOT_BORDER: '#FFFFFF',
  BLOCK_BG: '#FFF',
  BLOCK_BORDER: '#888',
  TEXT: '#333',
};
