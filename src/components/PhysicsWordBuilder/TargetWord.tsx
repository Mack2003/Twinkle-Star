import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { COLORS } from './game-constants';

interface TargetWordProps {
  word: string;
  placedLetters: Record<number, string>;
  currentIndex: number;
}

export default function TargetWord({ word, placedLetters, currentIndex }: TargetWordProps) {
  return (
    <View style={styles.container}>
      {word.split('').map((letter, index) => (
        <Slot
          key={index}
          isLocked={!!placedLetters[index]}
          isCurrent={index === currentIndex}
          letter={placedLetters[index] || ''}
        />
      ))}
    </View>
  );
}

function Slot({
  isLocked,
  isCurrent,
  letter,
}: {
  isLocked: boolean;
  isCurrent: boolean;
  letter: string;
}) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isLocked) {
      scale.value = withSequence(withSpring(1.2), withSpring(1));
    }
  }, [isLocked]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.slot,
        isLocked && styles.slotLocked,
        isCurrent && !isLocked && styles.slotCurrent,
        animatedStyle,
      ]}
    >
      <Text style={[styles.letterText, isLocked ? styles.textLocked : styles.textEmpty]}>
        {letter}
      </Text>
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
  letterText: {
    fontSize: 32,
    fontFamily: 'LilitaOne',
  },
  textEmpty: {
    color: 'transparent',
  },
  textLocked: {
    color: '#FFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
