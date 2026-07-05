import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { COLORS } from './game-constants';

interface LetterTrayProps {
  availableLetters: { id: string; letter: string }[];
  onLetterDrop: (id: string, letter: string, x: number, y: number) => void;
}

export default function LetterTray({ availableLetters, onLetterDrop }: LetterTrayProps) {
  return (
    <View style={styles.container} pointerEvents="box-none">
      <View style={styles.tray}>
        {availableLetters.map((item) => (
          <DraggableLetter key={item.id} item={item} onDrop={onLetterDrop} />
        ))}
      </View>
    </View>
  );
}

function DraggableLetter({
  item,
  onDrop,
}: {
  item: { id: string; letter: string };
  onDrop: (id: string, letter: string, x: number, y: number) => void;
}) {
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
    })
    .onEnd((event) => {
      isDragging.value = false;
      // We pass the absolute screen coordinates where it was dropped so it can be added to the physics engine
      runOnJS(onDrop)(item.id, item.letter, event.absoluteX, event.absoluteY);
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: isDragging.value ? 1.2 : 1 },
      ],
      zIndex: isDragging.value ? 100 : 1,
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
  container: {
    width: '100%',
    padding: 20,
    marginTop: 10,
    zIndex: 10,
  },
  tray: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
  },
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
