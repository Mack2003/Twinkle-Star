import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import Button3D from '@/components/Button3D';
import GameModal from '@/components/GameUI/GameModal';
import TimerDisplay from '@/components/GameUI/TimerDisplay';
import { playSoundEffect } from '@/utils/audioControl';
import { useTranslation } from '@/utils/i18n';
import { speakText, stopSpeaking } from '@/utils/speech';
import { triggerVibration } from '@/utils/vibrationControl';

import LetterTray from '../../components/PhysicsWordBuilder/LetterTray';
import TargetWord from '../../components/PhysicsWordBuilder/TargetWord';

type GameState = 'playing' | 'paused' | 'level_complete' | 'level_failed';

// Game Data
const LEVELS = [
  {
    word: 'CAT',
    letters: ['C', 'A', 'T', 'G', 'O', 'D'],
    startSpeech: {
      en: 'Let us build the word CAT. Drag the letters to the boxes.',
      bn: 'চলো CAT শব্দটি তৈরি করি। বাক্সগুলোতে অক্ষরগুলো টেনে আনো।',
    },
    wrongSpeech: {
      en: 'That is not right. Let us try again.',
      bn: 'এটি ঠিক নয়। চলো আবার চেষ্টা করি।',
    },
    successSpeech: { en: 'Awesome! You spelled CAT!', bn: 'দারুণ! তুমি CAT বানান করেছো!' },
    difficulty: { timeLimitMs: 60000 },
  },
  {
    word: 'DOG',
    letters: ['D', 'O', 'G', 'B', 'A', 'T'],
    startSpeech: { en: 'Now let us build DOG.', bn: 'এবার চলো DOG তৈরি করি।' },
    wrongSpeech: { en: 'Oops, try again!', bn: 'উফ, আবার চেষ্টা করো!' },
    successSpeech: { en: 'Great job, you spelled DOG!', bn: 'খুব ভালো, তুমি DOG বানান করেছো!' },
    difficulty: { timeLimitMs: 60000 },
  },
];

const LEVELS_BN = [
  {
    word: 'জল',
    letters: ['জ', 'ল', 'প', 'ম', 'ব', 'ক'],
    startSpeech: {
      en: 'Let us build the word জল. Drag the letters to the boxes.',
      bn: 'চলো জল শব্দটি তৈরি করি। বাক্সগুলোতে অক্ষরগুলো টেনে আনো।',
    },
    wrongSpeech: {
      en: 'That is not right. Let us try again.',
      bn: 'এটি ঠিক নয়। চলো আবার চেষ্টা করি।',
    },
    successSpeech: { en: 'Awesome! You spelled জল!', bn: 'দারুণ! তুমি জল বানান করেছো!' },
    difficulty: { timeLimitMs: 60000 },
  },
  {
    word: 'বল',
    letters: ['ব', 'ল', 'দ', 'ম', 'জ', 'ক'],
    startSpeech: { en: 'Now let us build বল.', bn: 'এবার চলো বল তৈরি করি।' },
    wrongSpeech: { en: 'Oops, try again!', bn: 'উফ, আবার চেষ্টা করো!' },
    successSpeech: { en: 'Great job, you spelled বল!', bn: 'খুব ভালো, তুমি বল বানান করেছো!' },
    difficulty: { timeLimitMs: 60000 },
  },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PhysicsWordBuilderScreen() {
  const { t } = useTranslation();
  const { lang } = useLocalSearchParams();
  const isBengaliLearning = lang === 'bengali';
  const currentLevels = isBengaliLearning ? LEVELS_BN : LEVELS;

  const [levelIndex, setLevelIndex] = useState(0);
  const currentLevel = currentLevels[levelIndex];

  const [placedLetters, setPlacedLetters] = useState<
    Record<number, { id: string; letter: string }>
  >({});
  const [availableLetters, setAvailableLetters] = useState<{ id: string; letter: string }[]>([]);
  const [isError, setIsError] = useState(false);
  const [isCheckingWord, setIsCheckingWord] = useState(false);

  // Timer state
  const [timeLeftMs, setTimeLeftMs] = useState<number | null>(null);

  // Use isPaused shared value so Worklets can react
  const isPausedSV = useSharedValue(false);
  const [gameState, setGameState] = useState<GameState>('playing');

  // Setup level defaults when level changes
  useEffect(() => {
    setTimeLeftMs(currentLevel.difficulty.timeLimitMs);
  }, [levelIndex]);

  // Update shared value when react state changes
  useEffect(() => {
    isPausedSV.value = gameState !== 'playing';
  }, [gameState]);

  const isHoveringTraySV = useSharedValue(false);
  const TRAY_Y_THRESHOLD = Dimensions.get('window').height - 300;

  // BackHandler integration
  useEffect(() => {
    const onBackPress = () => {
      if (gameState === 'playing') {
        setGameState('paused');
        stopSpeaking();
        return true; // Prevent default back
      } else {
        return true;
      }
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backHandler.remove();
  }, [gameState]);

  // Timer Logic
  useEffect(() => {
    if (gameState !== 'playing' || timeLeftMs === null || isCheckingWord) return;

    const timerInterval = setInterval(() => {
      setTimeLeftMs((prev) => {
        if (prev === null) return null;
        const next = prev - 1000;
        if (next <= 0) {
          clearInterval(timerInterval);
          setGameState('level_failed');
          triggerVibration('error');
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [gameState, timeLeftMs, isCheckingWord]);

  useEffect(() => {
    // Initialize available letters
    setAvailableLetters(
      currentLevel.letters.map((char, index) => ({
        id: `block-${index}-${char}`,
        letter: char,
      })),
    );
    setPlacedLetters({});
    setIsError(false);
    setIsCheckingWord(false);

    stopSpeaking();
    speakText(currentLevel.startSpeech);

    return () => {
      stopSpeaking();
    };
  }, [levelIndex]);

  const calculateSlotPosition = (index: number) => {
    const slotSize = 60;
    const gap = 10;
    const wordLength = currentLevel.word.length;
    const totalWidth = wordLength * slotSize + (wordLength - 1) * gap;
    const startX = (SCREEN_WIDTH - totalWidth) / 2;

    const slotY = 130;
    const slotX = startX + index * (slotSize + gap) + slotSize / 2;

    return { x: slotX, y: slotY };
  };

  const handleLetterDrop = useCallback(
    (id: string, letter: string, dropX: number, dropY: number, sourceIndex: number | null) => {
      if (gameState !== 'playing') return;

      setIsError(false); // Reset error state on new drop

      // Check if dropped back to the tray
      if (sourceIndex !== null && dropY > TRAY_Y_THRESHOLD) {
        playSoundEffect('click');
        const newPlaced = { ...placedLetters };
        delete newPlaced[sourceIndex];
        setPlacedLetters(newPlaced);
        setAvailableLetters((prev) => [...prev, { id, letter }]);
        return;
      }

      let closestSlot = -1;
      let minDistance = 100; // Snap radius

      for (let i = 0; i < currentLevel.word.length; i++) {
        const slotPos = calculateSlotPosition(i);
        const dist = Math.sqrt(Math.pow(dropX - slotPos.x, 2) + Math.pow(dropY - slotPos.y, 2));

        if (dist < minDistance) {
          minDistance = dist;
          closestSlot = i;
        }
      }

      if (closestSlot !== -1 && closestSlot !== sourceIndex) {
        playSoundEffect('click');

        const newPlaced = { ...placedLetters };
        let newAvailable = [...availableLetters];

        if (sourceIndex === null) {
          // Came from tray
          newAvailable = newAvailable.filter((l) => l.id !== id);

          if (newPlaced[closestSlot]) {
            // Swap with the one already in the slot -> send it to tray
            newAvailable.push(newPlaced[closestSlot]);
          }
          newPlaced[closestSlot] = { id, letter };
        } else {
          // Came from another slot
          if (newPlaced[closestSlot]) {
            // Swap the two slots!
            newPlaced[sourceIndex] = newPlaced[closestSlot];
            newPlaced[closestSlot] = { id, letter };
          } else {
            // Just move
            delete newPlaced[sourceIndex];
            newPlaced[closestSlot] = { id, letter };
          }
        }

        setAvailableLetters(newAvailable);
        setPlacedLetters(newPlaced);

        // Check if all slots are full
        if (Object.keys(newPlaced).length === currentLevel.word.length) {
          setIsCheckingWord(true); // Stop the timer immediately!

          // Check if correct
          let isCorrect = true;
          for (let i = 0; i < currentLevel.word.length; i++) {
            if (newPlaced[i].letter !== currentLevel.word[i]) {
              isCorrect = false;
              break;
            }
          }

          if (isCorrect) {
            setTimeout(() => {
              playSoundEffect('win');
              stopSpeaking();
              speakText(currentLevel.successSpeech).then(() => {
                setGameState('level_complete');
              });
            }, 500);
          } else {
            // All full but WRONG!
            triggerVibration('error');
            setIsError(true);
            playSoundEffect('wrong');

            stopSpeaking();
            speakText(currentLevel.wrongSpeech);

            // Return letters to tray
            setTimeout(() => {
              const lettersToReturn = Object.values(newPlaced);
              setAvailableLetters((prev) => [...prev, ...lettersToReturn]);
              setPlacedLetters({});
              setIsError(false);
              setIsCheckingWord(false); // Resume timer
            }, 1500); // 1.5 seconds later
          }
        }
      }
    },
    [currentLevel.word, placedLetters, availableLetters, gameState],
  );

  const handleRestartLevel = () => {
    setGameState('playing');
    setPlacedLetters({});
    setIsError(false);
    setIsCheckingWord(false);
    setAvailableLetters(
      currentLevel.letters.map((char, index) => ({
        id: `block-${index}-${char}`,
        letter: char,
      })),
    );
    setTimeLeftMs(currentLevel.difficulty.timeLimitMs);
    stopSpeaking();
    speakText(currentLevel.startSpeech);
  };

  const handlePreviousLevel = () => {
    if (levelIndex > 0) {
      setLevelIndex((prev) => prev - 1);
      setGameState('playing');
      setIsCheckingWord(false);
    }
  };

  const handleNextLevel = () => {
    if (levelIndex < currentLevels.length - 1) {
      setLevelIndex((prev) => prev + 1);
      setGameState('playing');
      setIsCheckingWord(false);
    }
  };

  const handleHearWord = () => {
    if (gameState !== 'playing') return;
    stopSpeaking();
    speakText(currentLevel.word);
  };

  // TargetWord now expects the full object, not just strings
  const simplePlacedLetters = placedLetters;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AvoidingViewScreenWrapper backgroundColor="#87CEEB">
        <View style={styles.gameArea}>
          <Pressable
            style={styles.backButton}
            onPress={() => {
              stopSpeaking();
              router.back();
            }}
          >
            <Ionicons name="arrow-back" size={28} color="#FFF" />
          </Pressable>

          <View style={styles.topRightControls}>
            <Pressable
              style={styles.pauseButton}
              onPress={() => {
                stopSpeaking();
                setGameState('paused');
              }}
            >
              <Ionicons name="pause" size={28} color="#FFF" />
            </Pressable>

            {/* Timer UI */}
            {timeLeftMs !== null && (
              <TimerDisplay timeLeftMs={timeLeftMs} isPaused={gameState !== 'playing'} />
            )}
          </View>

          <View style={{ marginTop: 100 }}>
            <TargetWord
              word={currentLevel.word}
              placedLetters={simplePlacedLetters}
              currentIndex={-1}
              isError={isError}
              isHoveringTraySV={isHoveringTraySV}
              trayYThreshold={TRAY_Y_THRESHOLD}
              onLetterDrop={handleLetterDrop}
            />
          </View>

          <View style={styles.speakerButtonContainer}>
            <Button3D
              onPress={handleHearWord}
              backgroundColor="#4CAF50"
              shadowColor="#2E7D32"
              depth={6}
              borderRadius={25}
              containerStyle={styles.speakerButtonWrapper}
            >
              <View style={styles.speakerInner}>
                <Ionicons name="volume-high" size={24} color="#FFF" />
                <Text style={styles.speakerText}>{t('hear_the_word')}</Text>
              </View>
            </Button3D>
          </View>

          <LetterTray
            availableLetters={availableLetters}
            isHoveringTraySV={isHoveringTraySV}
            onLetterDrop={handleLetterDrop}
          />

          <GameModal
            visible={gameState !== 'playing'}
            gameState={gameState}
            hasNextLevel={levelIndex + 1 < LEVELS.length}
            hasPreviousLevel={levelIndex > 0}
            onClose={() => {
              stopSpeaking();
              if (gameState === 'level_complete' || gameState === 'level_failed') {
                router.back();
              } else {
                setGameState('playing');
              }
            }}
            onResume={() => setGameState('playing')}
            onRestart={handleRestartLevel}
            onNextLevel={handleNextLevel}
            onPreviousLevel={handlePreviousLevel}
            onQuit={() => {
              stopSpeaking();
              router.back();
            }}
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
  speakerButtonContainer: {
    alignItems: 'center',
    marginTop: 30,
  },
  speakerButtonWrapper: {
    width: 220,
    height: 50,
  },
  speakerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  speakerText: {
    color: '#FFF',
    fontFamily: 'LilitaOne',
    fontSize: 20,
  },
  // Reused styles
  backButton: {
    position: 'absolute',
    top: 0,
    left: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  topRightControls: {
    position: 'absolute',
    top: 0,
    right: 20,
    alignItems: 'flex-end',
    zIndex: 100,
  },
  pauseButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
