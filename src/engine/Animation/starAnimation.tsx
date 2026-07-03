import { Group, Image, rect, useImage } from '@shopify/react-native-skia';
import { useDerivedValue, useFrameCallback, useSharedValue } from 'react-native-reanimated';

const IMAGE_WIDTH = 1700;
const IMAGE_HEIGHT = 700;

const COLS = 10;
const ROWS = 5;

const FRAME_WIDTH = IMAGE_WIDTH / COLS;
const FRAME_HEIGHT = IMAGE_HEIGHT / ROWS;

const TOTAL_FRAMES = COLS * ROWS;

// Animation Speed
const FPS = 12;
const FRAME_DURATION = 1000 / FPS;

export default function StarSpriteAnimation() {
  const sprite = useImage(require('../../assets/sprites/star_bouncing_sprite.png'));

  const currentFrame = useSharedValue(0);
  const elapsed = useSharedValue(0);

  useFrameCallback((frameInfo) => {
    elapsed.value += frameInfo.timeSincePreviousFrame ?? 0;

    if (elapsed.value >= FRAME_DURATION) {
      elapsed.value = 0;

      currentFrame.value++;

      if (currentFrame.value >= TOTAL_FRAMES) {
        currentFrame.value = 0; // Restart animation
      }
    }
  });

  const transform = useDerivedValue(() => {
    const row = Math.floor(currentFrame.value / COLS);
    const col = currentFrame.value % COLS;

    return [
      {
        translateX: -col * FRAME_WIDTH,
      },
      {
        translateY: -row * FRAME_HEIGHT,
      },
    ];
  });

  if (!sprite) return null;

  return (
    <Group clip={rect(-100, 0, FRAME_WIDTH, FRAME_HEIGHT)}>
      <Image
        image={sprite}
        x={0}
        y={0}
        width={IMAGE_WIDTH}
        height={IMAGE_HEIGHT}
        transform={transform}
      />
    </Group>
  );
}
