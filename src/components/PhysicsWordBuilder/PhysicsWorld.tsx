import {
  Canvas,
  Group,
  Path,
  RoundedRect,
  Text as SkiaText,
  matchFont,
} from '@shopify/react-native-skia';
import Matter from 'matter-js';
import React, { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { COLORS, PHYSICS } from './game-constants';
import { BodyData } from './usePhysicsWorld';

interface PhysicsWorldProps {
  width: number;
  height: number;
  bodies: BodyData[];
  engine: Matter.Engine | null;
}

export default function PhysicsWorld({ width, height, bodies, engine }: PhysicsWorldProps) {
  // Custom font matching for Skia
  const fontStyle = {
    fontFamily: Platform.select({ ios: 'LilitaOne', android: 'LilitaOne' }),
    fontSize: 32,
    fontWeight: 'bold' as const,
  };
  const font = matchFont(fontStyle);

  // Gesture handling for picking up blocks already in the world
  const panGesture = useMemo(() => {
    let draggedBodyId: string | null = null;
    let initialStaticState = false;

    return Gesture.Pan()
      .runOnJS(true)
      .onStart((e) => {
        if (!engine) return;
        // Find if we touched a block
        const clickedBodies = Matter.Query.point(engine.world.bodies, { x: e.x, y: e.y });
        if (clickedBodies.length > 0) {
          const body = clickedBodies[0];
          // Don't drag locked or static bodies (like the floor)
          if (body.isStatic && !body.label.startsWith('letter-')) return;

          const target = bodies.find((b) => b.body.id === body.id);
          if (target && !target.isLocked) {
            draggedBodyId = target.id;
            initialStaticState = target.body.isStatic;
            Matter.Body.setStatic(target.body, true); // make static while dragging
          }
        }
      })
      .onUpdate((e) => {
        if (draggedBodyId) {
          const target = bodies.find((b) => b.id === draggedBodyId);
          if (target) {
            Matter.Body.setPosition(target.body, { x: e.x, y: e.y });
            Matter.Body.setAngle(target.body, 0); // Keep upright while dragging
          }
        }
      })
      .onEnd((e) => {
        if (draggedBodyId) {
          const target = bodies.find((b) => b.id === draggedBodyId);
          if (target) {
            Matter.Body.setStatic(target.body, initialStaticState);
            Matter.Body.setVelocity(target.body, { x: e.velocityX / 10, y: e.velocityY / 10 }); // Apply throw momentum
          }
        }
        draggedBodyId = null;
      });
  }, [engine, bodies]);

  if (width === 0 || height === 0) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <GestureDetector gesture={panGesture}>
        <Canvas style={{ flex: 1 }}>
          {bodies.map((item) => {
            const { position, angle } = item.body;
            const size = PHYSICS.BLOCK.SIZE;
            const halfSize = size / 2;

            // Generate Skia path for text centering
            const textWidth = font.getTextWidth(item.letter);
            const textHeight = font.getSize();
            const textX = -textWidth / 2;
            const textY = textHeight / 3; // Approximate baseline adjustment

            return (
              <Group
                key={item.id}
                transform={[
                  { translateX: position.x },
                  { translateY: position.y },
                  { rotate: angle },
                ]}
              >
                {/* Block Background */}
                <RoundedRect
                  x={-halfSize}
                  y={-halfSize}
                  width={size}
                  height={size}
                  r={12}
                  color={item.isLocked ? COLORS.SLOT_LOCKED : COLORS.BLOCK_BG}
                />

                {/* Block Border (fake 3D bottom border could be achieved with a second rect, simplified here) */}
                <RoundedRect
                  x={-halfSize}
                  y={-halfSize}
                  width={size}
                  height={size}
                  r={12}
                  color={item.isLocked ? '#B39700' : COLORS.BLOCK_BORDER}
                  style="stroke"
                  strokeWidth={2}
                />

                {/* Letter Text */}
                <SkiaText
                  x={textX}
                  y={textY}
                  text={item.letter}
                  font={font}
                  color={item.isLocked ? '#FFF' : COLORS.TEXT}
                />
              </Group>
            );
          })}
        </Canvas>
      </GestureDetector>
    </View>
  );
}
