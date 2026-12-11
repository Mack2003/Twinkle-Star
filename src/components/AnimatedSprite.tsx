import { useEffect, useRef } from 'react';
import { View, ViewStyle } from 'react-native';

import {
  Canvas,
  Group,
  SkImage,
  Image as SkiaImage,
  rect,
  useImage,
} from '@shopify/react-native-skia';
import {
  Easing,
  cancelAnimation,
  runOnJS,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

export interface SpriteAnimationConfig {
  /** The source of the sprite sheet image for this specific animation */
  source: any;
  /** Number of columns in this sprite sheet (overrides global default) */
  columns?: number;
  /** Number of rows in this sprite sheet (overrides global default) */
  rows?: number;
  /** The starting frame index for this animation (defaults to 0) */
  startFrame?: number;
  /** The ending frame index for this animation (defaults to columns * rows - 1) */
  endFrame?: number;
  /** Frames per second to play this animation (overrides global default) */
  fps?: number;
  /** Whether the animation should loop infinitely (defaults to true) */
  loop?: boolean;
  /** Display width on the device screen (overrides global default) */
  displayWidth?: number;
  /** Display height on the device screen (overrides global default) */
  displayHeight?: number;
  /** Explicit width of a single frame in the sprite sheet (overrides global default) */
  frameWidth?: number;
  /** Explicit height of a single frame in the sprite sheet (overrides global default) */
  frameHeight?: number;
}

export interface CharacterConfig {
  /** Unique identifier for the character */
  id: string;
  /** Global default display width on the device */
  defaultDisplayWidth: number;
  /** Global default display height on the device */
  defaultDisplayHeight: number;
  /** Global default columns */
  defaultColumns: number;
  /** Global default rows */
  defaultRows: number;
  /** Global default FPS */
  defaultFps: number;
  /** Global default explicit frame width (optional) */
  defaultFrameWidth?: number;
  /** Global default explicit frame height (optional) */
  defaultFrameHeight?: number;
  /** Dictionary mapping animation names (e.g., 'idle', 'jump') to their configuration */
  animations: Record<string, SpriteAnimationConfig>;
}

export interface AnimatedSpriteProps {
  /** The character configuration JSON object */
  character: CharacterConfig;
  /** The specific animation key to play (must exist in character.animations) */
  animation: string;
  /** X position (only used when asSkiaNode is true) */
  x?: number;
  /** Y position (only used when asSkiaNode is true) */
  y?: number;
  /** Whether the animation is currently playing (default: true) */
  playing?: boolean;
  /** Override the loop behavior defined in the character config. If undefined, falls back to config. */
  loopOverride?: boolean;
  /** Override the fps defined in the character config. If undefined, falls back to config. */
  fpsOverride?: number;
  /** If true, renders only Skia elements instead of wrapping in a View/Canvas */
  asSkiaNode?: boolean;
  /** Optional override for rendered sprite width */
  displayWidth?: number;
  /** Optional override for rendered sprite height */
  displayHeight?: number;
  /** Optional styles for the wrapping View (only used when asSkiaNode is false) */
  style?: ViewStyle;
  /** Callback fired when a non-looping animation finishes its sequence */
  onAnimationEnd?: () => void;
  /** Callback fired once the sprite texture image is decoded and ready to render */
  onReady?: () => void;
  /** Optional pre-decoded shared SkImage (skips duplicate per-instance useImage decoding) */
  imageOverride?: SkImage | null;
}

export default function AnimatedSprite({
  character,
  animation,
  x = 0,
  y = 0,
  playing = true,
  loopOverride,
  fpsOverride,
  asSkiaNode = false,
  displayWidth: displayWidthOverride,
  displayHeight: displayHeightOverride,
  style,
  onAnimationEnd,
  onReady,
  imageOverride,
}: AnimatedSpriteProps) {
  // Extract the specific animation config
  const activeAnimConfig = character.animations[animation];

  if (!activeAnimConfig) {
    console.warn(`Animation "${animation}" not found in character "${character.id}"`);
  }

  const { source, loop = true } = activeAnimConfig || {};

  const hookedImage = useImage(imageOverride ? null : source);
  const nextImage = imageOverride ?? hookedImage;

  // Retain the last valid image/config to prevent flickering while the new image loads
  const lastValidImage = useRef<SkImage | null>(null);
  const lastValidConfig = useRef<SpriteAnimationConfig | null>(null);

  if (nextImage && activeAnimConfig) {
    lastValidImage.current = nextImage;
    lastValidConfig.current = activeAnimConfig;
  }

  const image = nextImage || lastValidImage.current;
  const configToUse = (nextImage ? activeAnimConfig : lastValidConfig.current) || activeAnimConfig;

  // Use animation specific values, fallback to character global defaults
  const columns = configToUse?.columns ?? character.defaultColumns;
  const rows = configToUse?.rows ?? character.defaultRows;
  const fps = fpsOverride ?? configToUse?.fps ?? character.defaultFps;
  const displayWidth =
    displayWidthOverride ?? configToUse?.displayWidth ?? character.defaultDisplayWidth;
  const displayHeight =
    displayHeightOverride ?? configToUse?.displayHeight ?? character.defaultDisplayHeight;

  const customFrameWidth = configToUse?.frameWidth ?? character.defaultFrameWidth;
  const customFrameHeight = configToUse?.frameHeight ?? character.defaultFrameHeight;

  const startFrame = configToUse?.startFrame ?? 0;
  const endFrame = configToUse?.endFrame ?? columns * rows - 1;

  const shouldLoop = loopOverride !== undefined ? loopOverride : loop;

  const currentFrameOffset = useSharedValue(0);

  // Total frames in the specific animation slice
  const animationFrameCount = endFrame - startFrame + 1;
  const hasReportedReadyRef = useRef(false);

  useEffect(() => {
    hasReportedReadyRef.current = false;
  }, [source, animation]);

  useEffect(() => {
    if (image && configToUse && !hasReportedReadyRef.current) {
      hasReportedReadyRef.current = true;
      onReady?.();
    }
  }, [image, configToUse, onReady]);

  useEffect(() => {
    if (playing && animationFrameCount > 0 && image && configToUse) {
      // Calculate total duration based on total frames and desired FPS
      const duration = (animationFrameCount / fps) * 1000;

      currentFrameOffset.value = 0;

      if (shouldLoop) {
        currentFrameOffset.value = withRepeat(
          withTiming(animationFrameCount, { duration, easing: Easing.linear }),
          -1,
          false,
        );
      } else {
        // Play once and stop at the final frame, then notify JS thread
        currentFrameOffset.value = withTiming(
          animationFrameCount - 0.01,
          { duration, easing: Easing.linear },
          (finished) => {
            if (finished && onAnimationEnd) {
              runOnJS(onAnimationEnd)();
            }
          },
        );
      }
    } else {
      cancelAnimation(currentFrameOffset);
    }

    return () => cancelAnimation(currentFrameOffset);
  }, [playing, animationFrameCount, fps, shouldLoop, image, configToUse, onAnimationEnd]);

  const transform = useDerivedValue(() => {
    if (!image || !configToUse) return [];

    // Floor the value to get the discrete offset, then add startFrame
    // Modulo ensures we loop properly around the frame slice
    const safeOffset = Math.floor(currentFrameOffset.value) % animationFrameCount;
    const actualFrame = startFrame + safeOffset;

    // Calculate the column and row for this frame within the entire spritesheet
    const col = actualFrame % columns;
    const row = Math.floor(actualFrame / columns);

    // Use custom frame sizes if provided, otherwise dynamically calculate from image size
    const frameWidth = customFrameWidth || image.width() / columns;
    const frameHeight = customFrameHeight || image.height() / rows;

    const scaleX = displayWidth / frameWidth;
    const scaleY = displayHeight / frameHeight;

    const translateX = -(col * frameWidth);
    const translateY = -(row * frameHeight);

    return [{ scaleX }, { scaleY }, { translateX }, { translateY }];
  }, [
    image,
    columns,
    rows,
    startFrame,
    animationFrameCount,
    displayWidth,
    displayHeight,
    customFrameWidth,
    customFrameHeight,
    configToUse,
  ]);

  // Don't render anything until the image is loaded or if config is invalid
  if (!image || !configToUse) {
    if (asSkiaNode) return null;
    return <View style={[{ width: displayWidth, height: displayHeight }, style]} />;
  }

  // The core Skia elements that render the animated sprite
  const skiaNode = (
    <Group
      transform={[{ translateX: x }, { translateY: y }]}
      clip={rect(0, 0, displayWidth, displayHeight)}
    >
      <Group transform={transform}>
        <SkiaImage image={image} x={0} y={0} width={image.width()} height={image.height()} />
      </Group>
    </Group>
  );

  // If used inside an existing Canvas, return the raw Skia nodes
  if (asSkiaNode) {
    return skiaNode;
  }

  // Otherwise, standalone mode: wrap in a View and Canvas
  return (
    <View style={[{ width: displayWidth, height: displayHeight, overflow: 'hidden' }, style]}>
      <Canvas style={{ flex: 1 }}>{skiaNode}</Canvas>
    </View>
  );
}
