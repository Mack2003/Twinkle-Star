import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  SharedValue,
} from 'react-native-reanimated';

import DraggableLetter from './DraggableLetter';
import { COLORS } from './game-constants';

interface TargetWordProps {
  word: string;
  placedLetters: Record<number, { id: string; letter: string }>;
  currentIndex: number;
  isError?: boolean;
  isHoveringTraySV: SharedValue<boolean>;
  trayYThreshold: number;
  onLetterDrop: (
    id: string,
    letter: string,
    x: number,
    y: number,
    sourceIndex: number | null,
  ) => void;
}

export default function TargetWord({
  word,
  placedLetters,
  currentIndex,
  isError = false,
  isHoveringTraySV,
  trayYThreshold,
  onLetterDrop,
}: TargetWordProps) {
  return (
    <View style={styles.container}>
      {word.split('').map((_letter, index) => (
        <Slot
          key={index}
          isLocked={!!placedLetters[index]}
          isCurrent={index === currentIndex}
          isError={isError}
          item={placedLetters[index]}
          sourceIndex={index}
          isHoveringTraySV={isHoveringTraySV}
          trayYThreshold={trayYThreshold}
          onDrop={onLetterDrop}
        />
      ))}
    </View>
  );
}

function Slot({
  isLocked,
  isCurrent,
  isError,
  item,
  sourceIndex,
  isHoveringTraySV,
  trayYThreshold,
  onDrop,
}: {
  isLocked: boolean;
  isCurrent: boolean;
  isError: boolean;
  item?: { id: string; letter: string };
  sourceIndex: number;
  isHoveringTraySV: SharedValue<boolean>;
  trayYThreshold: number;
  onDrop: (id: string, letter: string, x: number, y: number, sourceIndex: number | null) => void;
}) {
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);

  useEffect(() => {
    if (isError) {
      // Shake animation
      translateX.value = withSequence(
        withTiming(-5, { duration: 50 }),
        withTiming(5, { duration: 50 }),
        withTiming(-5, { duration: 50 }),
        withTiming(5, { duration: 50 }),
        withTiming(0, { duration: 50 }),
      );
    }
  }, [isError]);

  useEffect(() => {
    if (isLocked) {
      scale.value = withSequence(withSpring(1.2), withSpring(1));
    }
  }, [isLocked]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }, { translateX: translateX.value }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.slot,
        isLocked && styles.slotLocked,
        isCurrent && !isLocked && styles.slotCurrent,
        isError && styles.slotError,
        animatedStyle,
      ]}
    >
      {item ? (
        <DraggableLetter
          item={item}
          sourceIndex={sourceIndex}
          isHoveringTraySV={isHoveringTraySV}
          trayYThreshold={trayYThreshold}
          onDrop={onDrop}
        />
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    gap: 10,
    zIndex: 5,
  },
  slot: {
    width: 60,
    height: 60,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: COLORS.SLOT_BORDER,
    backgroundColor: COLORS.SLOT_EMPTY,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotCurrent: {
    borderColor: '#00D8FF',
    borderWidth: 4,
    shadowColor: '#00D8FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  slotLocked: {
    backgroundColor: COLORS.SLOT_LOCKED,
    borderColor: '#B39700',
  },
  slotError: {
    backgroundColor: '#FF5252',
    borderColor: '#D32F2F',
  },
});
