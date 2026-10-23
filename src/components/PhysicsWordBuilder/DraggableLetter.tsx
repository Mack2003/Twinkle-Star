import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  SharedValue,
} from 'react-native-reanimated';

import { COLORS } from './game-constants';

interface DraggableLetterProps {
  item: { id: string; letter: string };
  sourceIndex: number | null;
  isHoveringTraySV?: SharedValue<boolean>;
  trayYThreshold?: number;
  onDrop: (id: string, letter: string, x: number, y: number, sourceIndex: number | null) => void;
}

export default function DraggableLetter({
  item,
  sourceIndex,
  isHoveringTraySV,
  trayYThreshold,
  onDrop,
}: DraggableLetterProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const gesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
      isDragging.value = true;
    })
    .onUpdate((event) => {
      translateX.value = startX.value + event.translationX;
      translateY.value = startY.value + event.translationY;

      if (isHoveringTraySV && trayYThreshold && sourceIndex !== null) {
        isHoveringTraySV.value = event.absoluteY > trayYThreshold;
      }
    })
    .onEnd((event) => {
      isDragging.value = false;
      if (isHoveringTraySV) {
        isHoveringTraySV.value = false;
      }
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      runOnJS(onDrop)(item.id, item.letter, event.absoluteX, event.absoluteY, sourceIndex);
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: isDragging.value ? 1.2 : 1 },
      ],
      zIndex: isDragging.value ? 100 : 1,
      position: sourceIndex !== null ? 'absolute' : 'relative',
    };
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.letterBlock, animatedStyle]}>
        <Text style={styles.letterText}>{item.letter}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  letterBlock: {
    width: 60,
    height: 60,
    backgroundColor: COLORS.BLOCK_BG,
    borderRadius: 12,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: COLORS.BLOCK_BORDER,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  letterText: {
    fontSize: 32,
    fontFamily: 'LilitaOne',
    color: COLORS.TEXT,
  },
});
