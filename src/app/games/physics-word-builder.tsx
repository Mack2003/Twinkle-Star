import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import { playSoundEffect } from '@/utils/audioControl';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Dimensions, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import HUD from '../../components/PhysicsWordBuilder/HUD';
import LetterTray from '../../components/PhysicsWordBuilder/LetterTray';
import PhysicsWorld from '../../components/PhysicsWordBuilder/PhysicsWorld';
import TargetWord from '../../components/PhysicsWordBuilder/TargetWord';
import { usePhysicsWorld } from '../../components/PhysicsWordBuilder/usePhysicsWorld';

// Temporary Game Data
const LEVELS = [
  { word: 'CAT', letters: ['C', 'A', 'T', 'G', 'O', 'D'] },
  { word: 'DOG', letters: ['D', 'O', 'G', 'B', 'A', 'T'] },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PhysicsWordBuilderScreen() {
  const [levelIndex, setLevelIndex] = useState(0);
  const currentLevel = LEVELS[levelIndex];

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const maxTime = 60;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [placedLetters, setPlacedLetters] = useState<Record<number, string>>({});
  const [availableLetters, setAvailableLetters] = useState<{ id: string; letter: string }[]>([]);

  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const { engine, bodies, addLetterBody, removeBody, lockBodyToSlot } = usePhysicsWorld(
    dimensions.width,
    dimensions.height,
  );

  useEffect(() => {
    // Initialize available letters
    setAvailableLetters(
      currentLevel.letters.map((char, index) => ({
        id: `block-${index}-${char}`,
        letter: char,
      })),
    );
    setCurrentIndex(0);
    setPlacedLetters({});
  }, [levelIndex]);

  useEffect(() => {
    // Timer Logic
    const timerId = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerId);
          handleGameOver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerId);
  }, [levelIndex]);

  const handleGameOver = () => {
    playSoundEffect('wrong');
    Alert.alert('Time is up!', 'Try again?', [
      {
        text: 'Retry',
        onPress: () => {
          setTimeLeft(maxTime);
          setLives(3);
          setScore(0);
        },
      },
      { text: 'Exit', onPress: () => router.back() },
    ]);
  };

  const handleLevelComplete = () => {
    playSoundEffect('win');
    Alert.alert('Awesome!', 'You spelled the word correctly!', [
      {
        text: 'Next Level',
        onPress: () => {
          if (levelIndex + 1 < LEVELS.length) {
            setLevelIndex(levelIndex + 1);
          } else {
            Alert.alert('You Won!', 'You completed all levels!');
            router.back();
          }
        },
      },
    ]);
  };

  const calculateSlotPosition = (index: number) => {
    const slotSize = 60;
    const gap = 10;
    const wordLength = currentLevel.word.length;
    const totalWidth = wordLength * slotSize + (wordLength - 1) * gap;
    const startX = (SCREEN_WIDTH - totalWidth) / 2;

    // We assume TargetWord container has a margin top of roughly 20 from HUD
    // HUD is roughly 80-100 tall. So TargetWord Y is ~100.
    const slotY = 130;
    const slotX = startX + index * (slotSize + gap) + slotSize / 2; // Center of slot

    return { x: slotX, y: slotY };
  };

  const handleLetterDrop = useCallback(
    (id: string, letter: string, dropX: number, dropY: number) => {
      // 1. Remove it from the UI tray
      setAvailableLetters((prev) => prev.filter((l) => l.id !== id));

      // 2. Add it to the physics world exactly where it was dropped
      addLetterBody(id, letter, dropX, dropY);

      // 3. Immediately check if it was dropped over the correct slot
      const requiredLetter = currentLevel.word[currentIndex];
      if (letter === requiredLetter) {
        const { x: slotX, y: slotY } = calculateSlotPosition(currentIndex);

        // Calculate distance
        const dist = Math.sqrt(Math.pow(dropX - slotX, 2) + Math.pow(dropY - slotY, 2));

        if (dist < 80) {
          // Tolerance radius
          playSoundEffect('click'); // Correct placement sound
          setScore((prev) => prev + 100);
          lockBodyToSlot(id, slotX, slotY);

          setPlacedLetters((prev) => ({ ...prev, [currentIndex]: letter }));

          const nextIndex = currentIndex + 1;
          setCurrentIndex(nextIndex);

          if (nextIndex >= currentLevel.word.length) {
            setTimeout(handleLevelComplete, 500);
          }
        } else {
          // Correct letter, but dropped in the wrong place! Let it fall.
        }
      } else {
        // Wrong letter dropped! Let it bounce and fall to the ground.
        // Optional penalty:
        // setScore(prev => Math.max(0, prev - 10));
      }
    },
    [currentIndex, currentLevel.word, addLetterBody, lockBodyToSlot],
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AvoidingViewScreenWrapper backgroundColor="#87CEEB">
        <View
          style={styles.gameArea}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            setDimensions({ width, height });
          }}
        >
          <HUD
            score={score}
            lives={lives}
            timeLeft={timeLeft}
            maxTime={maxTime}
            onPause={() => router.back()}
          />

          <TargetWord
            word={currentLevel.word}
            placedLetters={placedLetters}
            currentIndex={currentIndex}
          />

          <LetterTray availableLetters={availableLetters} onLetterDrop={handleLetterDrop} />

          <PhysicsWorld
            width={dimensions.width}
            height={dimensions.height}
            bodies={bodies}
            engine={engine}
          />
        </View>
      </AvoidingViewScreenWrapper>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  gameArea: {
    flex: 1,
    position: 'relative',
  },
});
