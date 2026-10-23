import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import DraggableLetter from './DraggableLetter';
import { COLORS } from './game-constants';

interface LetterTrayProps {
  availableLetters: { id: string; letter: string }[];
  isHoveringTraySV: SharedValue<boolean>;
  onLetterDrop: (
    id: string,
    letter: string,
    x: number,
    y: number,
    sourceIndex: number | null,
  ) => void;
}

export default function LetterTray({
  availableLetters,
  isHoveringTraySV,
  onLetterDrop,
}: LetterTrayProps) {
  const animatedOverlayStyle = useAnimatedStyle(() => {
    return {
      opacity: isHoveringTraySV.value ? 1 : 0,
      borderColor: isHoveringTraySV.value ? '#FF5252' : 'transparent',
    };
  });
  return (
    <View style={styles.container} pointerEvents="box-none">
      <Animated.View style={[styles.trayWrapper, animatedOverlayStyle]}>
        <View style={styles.overlayTextContainer}>
          <Text style={styles.overlayText}>Place here to remove</Text>
        </View>
      </Animated.View>

      <View style={styles.tray}>
        {availableLetters.map((item) => (
          <DraggableLetter key={item.id} item={item} sourceIndex={null} onDrop={onLetterDrop} />
        ))}
      </View>
    </View>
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
  trayWrapper: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    bottom: 0,
    borderWidth: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 82, 82, 0.2)',
    zIndex: 5,
  },
  overlayTextContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayText: {
    fontFamily: 'LilitaOne',
    fontSize: 24,
    color: '#FF5252',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
