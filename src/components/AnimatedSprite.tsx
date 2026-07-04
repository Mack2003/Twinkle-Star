import React, { useEffect } from 'react';
import { View, ViewStyle } from 'react-native';
import { Canvas, Image as SkiaImage, useImage, Group, rect } from '@shopify/react-native-skia';
import {
  useSharedValue,
  useDerivedValue,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';

export interface AnimatedSpriteProps {
  /** The source of the sprite sheet image (e.g., require('./assets/sprite.png')) */
  source: any;
  /** Number of columns in the sprite sheet */
  columns: number;
  /** Number of rows in the sprite sheet */
  rows: number;
  /** Total number of frames (defaults to columns * rows). Useful if the last few cells are empty. */
  totalFrames?: number;
  /** Frames per second to play the animation (default: 24) */
  fps?: number;
  /** Width of the rendered sprite on screen */
  width: number;
  /** Height of the rendered sprite on screen */
  height: number;
  /** X position (only used when asSkiaNode is true) */
  x?: number;
  /** Y position (only used when asSkiaNode is true) */
  y?: number;
  /** Whether the animation is currently playing (default: true) */
  playing?: boolean;
  /** Whether the animation should loop infinitely (default: true) */
  loop?: boolean;
  /** If true, renders only Skia elements instead of wrapping in a View/Canvas */
  asSkiaNode?: boolean;
  /** Optional styles for the wrapping View (only used when asSkiaNode is false) */
  style?: ViewStyle;
}

export default function AnimatedSprite({
  source,
  columns,
  rows,
  totalFrames: customTotalFrames,
  fps = 24,
  width,
  height,
  x = 0,
  y = 0,
  playing = true,
  loop = true,
  asSkiaNode = false,
  style,
}: AnimatedSpriteProps) {
  const image = useImage(source);
  const totalFrames = customTotalFrames ?? columns * rows;
  const currentFrame = useSharedValue(0);

  useEffect(() => {
    if (playing && totalFrames > 0 && image) {
      // Calculate total duration based on total frames and desired FPS
      const duration = (totalFrames / fps) * 1000;

      currentFrame.value = 0;
      currentFrame.value = withRepeat(
        withTiming(totalFrames, { duration, easing: Easing.linear }),
        loop ? -1 : 1,
        false,
      );
    } else {
      cancelAnimation(currentFrame);
    }

    return () => cancelAnimation(currentFrame);
  }, [playing, totalFrames, fps, loop, image]);

  const transform = useDerivedValue(() => {
    if (!image) return [];

    // Floor the value to get the discrete current frame index
    const safeFrame = Math.floor(currentFrame.value) % totalFrames;

    // Calculate the column and row for this frame
    const col = safeFrame % columns;
    const row = Math.floor(safeFrame / columns);

    // Dynamic frame width and height based on the actual loaded image
    const frameWidth = image.width() / columns;
    const frameHeight = image.height() / rows;

    const scaleX = width / frameWidth;
    const scaleY = height / frameHeight;

    const translateX = -(col * frameWidth);
    const translateY = -(row * frameHeight);

    return [{ scaleX }, { scaleY }, { translateX }, { translateY }];
  }, [image, columns, rows, totalFrames, width, height]);

  // Don't render anything until the image is loaded
  if (!image) {
    if (asSkiaNode) return null;
    return <View style={[{ width, height }, style]} />;
  }

  // The core Skia elements that render the animated sprite
  const skiaNode = (
    <Group transform={[{ translateX: x }, { translateY: y }]} clip={rect(0, 0, width, height)}>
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
    <View style={[{ width, height, overflow: 'hidden' }, style]}>
      <Canvas style={{ flex: 1 }}>{skiaNode}</Canvas>
    </View>
  );
}
