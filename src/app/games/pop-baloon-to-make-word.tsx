import { useEffect, useRef, useState } from 'react';
import { BackHandler, Dimensions, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import AnimatedSprite from '@/components/AnimatedSprite';
import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import GameModal from '@/components/GameUI/GameModal';
import TimerDisplay from '@/components/GameUI/TimerDisplay';
import PageLoader from '@/components/PageLoader';
import {
  BOOK_KNOW_YOUR_ALPHABET,
  CARTOON_BABBYCOW_LEARN_ALPHABET,
  FLOATING_LAKE_PLATFORM_IMAGE,
} from '@/constants/images';
import { balloonLevels } from '@/data/balloonGameData';
import { balloonLevelsBn } from '@/data/balloonGameDataBn';
import { floatingBalloonCharacterConfig } from '@/data/characters/floating-balloon';
import { playSound, playSoundEffect } from '@/utils/audioControl';
import { useTranslation } from '@/utils/i18n';
import { speakText, stopSpeaking } from '@/utils/speech';
import { triggerVibration } from '@/utils/vibrationControl';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BALLOON_COLORS = ['#FF5252', '#4CAF50', '#2196F3', '#FFEB3B', '#9C27B0', '#FF9800'];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ALPHABET_BN = 'অআইঈউঊঋএঐওঔকখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহড়ঢ়য়ৎংঃঁ'.split('');

type BalloonData = {
  id: string;
  letter: string;
  color: string;
  x: number;
  duration: number;
};

type GameState = 'playing' | 'paused' | 'level_complete' | 'level_failed';

export default function PopBalloonGameScreen() {
  const { t } = useTranslation();
  const { lang } = useLocalSearchParams();
  const isBengaliLearning = lang === 'bengali';
  const currentLevels = isBengaliLearning ? balloonLevelsBn : balloonLevels;
  const currentAlphabet = isBengaliLearning ? ALPHABET_BN : ALPHABET;

  const [levelIndex, setLevelIndex] = useState(0);
  const currentLevel = currentLevels[levelIndex];
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  const [balloons, setBalloons] = useState<BalloonData[]>([]);
  const [pageLoaded, setPageLoaded] = useState(false);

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
    if (gameState !== 'playing' || timeLeftMs === null) return;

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
  }, [gameState, timeLeftMs]);

  // Level sequence logic
  useEffect(() => {
    if (!pageLoaded) return;

    if (levelIndex === 0) {
      speakText('Pop the balloon with the letter').then(() => {
        if (gameState === 'playing') return speakText(currentLevel.startSpeech);
      });
    } else {
      if (gameState === 'playing') speakText(currentLevel.startSpeech);
    }

    return () => {
      stopSpeaking();
    };
  }, [levelIndex, pageLoaded]);

  // Spawner
  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      // Randomness based on level difficulty similarity percentage
      const randomChance = Math.random() * 100;
      const isFromWord = randomChance <= currentLevel.difficulty.balloonWordSimilarity;

      let spawnLetter;
      if (isFromWord) {
        // Pick a random letter from the current word
        const wordLetters = currentLevel.word.split('');
        const availableLetters = currentAlphabet.filter((l) => !currentLevel.word.includes(l));
        spawnLetter = wordLetters[Math.floor(Math.random() * wordLetters.length)];
      } else {
        // Pick a completely random letter from the alphabet
        spawnLetter = currentAlphabet[Math.floor(Math.random() * currentAlphabet.length)];
      }

      const newBalloon: BalloonData = {
        id: Math.random().toString(36).substring(7),
        letter: spawnLetter,
        color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
        x: Math.random() * (SCREEN_WIDTH - 80),
        duration: 4000 + Math.random() * 3000,
      };

      setBalloons((prev) => [...prev, newBalloon]);
    }, 1500);

    return () => clearInterval(interval);
  }, [currentLetterIndex, currentLevel, gameState]);

  const handleBalloonPop = (id: string, letter: string) => {
    if (gameState !== 'playing') return;
    playSound();
    setBalloons((prev) => prev.filter((b) => b.id !== id));
    const targetLetter = currentLevel.word[currentLetterIndex];

    if (letter === targetLetter) {
      const successSpeech = currentLevel.letterSpeeches[currentLetterIndex];
      const nextIndex = currentLetterIndex + 1;
      setCurrentLetterIndex(nextIndex);

      speakText(successSpeech).then(() => {
        if (nextIndex >= currentLevel.word.length) {
          setGameState('level_complete');
          playSoundEffect('win');
        }
      });
    } else {
      triggerVibration('info');
      speakText(`${letter}!`).then(() => {
        return speakText(currentLevel.wrongSpeech);
      });
    }
  };

  const handleRestartLevel = () => {
    setGameState('playing');
    setCurrentLetterIndex(0);
    setBalloons([]);
    setTimeLeftMs(currentLevel.difficulty.timeLimitMs);
    speakText(currentLevel.startSpeech);
  };

  const handlePreviousLevel = () => {
    if (levelIndex > 0) {
      setLevelIndex((prev) => prev - 1);
      setCurrentLetterIndex(0);
      setBalloons([]);
      setGameState('playing');
    }
  };

  const handleNextLevel = () => {
    if (levelIndex < currentLevels.length - 1) {
      setLevelIndex((prev) => prev + 1);
      setCurrentLetterIndex(0);
      setBalloons([]);
      setGameState('playing');
    }
  };

  return (
    <PageLoader
      onLoadComplete={() => setPageLoaded(true)}
      assets={[
        BOOK_KNOW_YOUR_ALPHABET,
        CARTOON_BABBYCOW_LEARN_ALPHABET,
        FLOATING_LAKE_PLATFORM_IMAGE,
      ]}
      overlayImage={BOOK_KNOW_YOUR_ALPHABET}
      overlayText={t('loading_balloon_pop')}
    >
      <AvoidingViewScreenWrapper backgroundColor="#87CEEB">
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

          {/* Timer Component */}
          {timeLeftMs !== null && (
            <TimerDisplay timeLeftMs={timeLeftMs} isPaused={gameState !== 'playing'} />
          )}
        </View>

        <View style={styles.gameContainer}>
          {balloons.map((b) => (
            <FloatingBalloon
              key={b.id}
              data={b}
              isPausedSV={isPausedSV}
              onPop={() => handleBalloonPop(b.id, b.letter)}
              onEscape={() => setBalloons((prev) => prev.filter((x) => x.id !== b.id))}
            />
          ))}

          <HoveringPlatform
            word={currentLevel.word}
            currentIndex={currentLetterIndex}
            isPausedSV={isPausedSV}
          />
        </View>

        <GameModal
          visible={gameState !== 'playing'}
          gameState={gameState}
          hasNextLevel={levelIndex + 1 < balloonLevels.length}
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
      </AvoidingViewScreenWrapper>
    </PageLoader>
  );
}

function HoveringPlatform({
  word,
  currentIndex,
  isPausedSV,
}: {
  word: string;
  currentIndex: number;
  isPausedSV: SharedValue<boolean>;
}) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);

  const startAnimation = () => {
    translateY.value = withRepeat(
      withTiming(15, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    translateX.value = withRepeat(
      withTiming(8, { duration: 3500, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  };

  useEffect(() => {
    startAnimation();
  }, []);

  // Effect to cancel/restart animations when pause state changes
  useEffect(() => {
    if (isPausedSV.value) {
      cancelAnimation(translateY);
      cancelAnimation(translateX);
    } else {
      startAnimation();
    }
  }, [isPausedSV.value]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { translateX: translateX.value }],
  }));

  const maxAvailableWidth = SCREEN_WIDTH - 60;
  const gap = 8;
  const totalGapWidth = (word.length - 1) * gap;
  const calculatedSlotWidth = Math.min(50, (maxAvailableWidth - totalGapWidth) / word.length);
  const scaleFactor = calculatedSlotWidth / 50;
  const slotHeight = 60 * scaleFactor;

  return (
    <Animated.View style={[styles.platformContainer, animatedStyle]} pointerEvents="none">
      <Image
        source={FLOATING_LAKE_PLATFORM_IMAGE}
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch' }]}
      />
      <View style={[styles.wordContainer, { gap }]}>
        {word.split('').map((letter, i) => (
          <View
            key={i}
            style={[
              styles.slot,
              i < currentIndex ? styles.slotFilled : {},
              { width: calculatedSlotWidth, height: slotHeight },
            ]}
          >
            <Text
              style={[
                styles.slotText,
                i >= currentIndex ? { color: 'transparent' } : {},
                { fontSize: 32 * scaleFactor },
              ]}
            >
              {letter}
            </Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

function FloatingBalloon({
  data,
  onPop,
  onEscape,
  isPausedSV,
}: {
  data: BalloonData;
  onPop: () => void;
  onEscape: () => void;
  isPausedSV: SharedValue<boolean>;
}) {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const hasFinished = useRef(false);

  const startFlight = (duration: number) => {
    if (hasFinished.current) return;
    translateY.value = withTiming(-100, { duration, easing: Easing.linear }, (finished) => {
      if (finished) {
        hasFinished.current = true;
        runOnJS(onEscape)();
      }
    });
  };

  useEffect(() => {
    startFlight(data.duration);
  }, []);

  useEffect(() => {
    if (isPausedSV.value) {
      cancelAnimation(translateY);
    } else {
      if (hasFinished.current) return;
      const progress = (SCREEN_HEIGHT - translateY.value) / (SCREEN_HEIGHT + 100);
      const remainingDuration = data.duration * Math.max(0.01, 1 - progress);
      startFlight(remainingDuration);
    }
  }, [isPausedSV.value]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.balloonContainer, { left: data.x }, animatedStyle]}>
      <Pressable onPress={onPop} style={styles.balloon}>
        <View style={{ position: 'absolute', width: 150, height: 150 }}>
          <AnimatedSprite
            character={floatingBalloonCharacterConfig}
            animation="floatingYellowish"
          />
        </View>
        <Text style={styles.letter}>{data.letter}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backButton: {
    position: 'absolute',
    top: 50,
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
    top: 50,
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
  gameContainer: { flex: 1, position: 'relative', overflow: 'hidden' },
  balloonContainer: {
    position: 'absolute',
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  balloon: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  letter: {
    fontSize: 40,
    fontFamily: 'LilitaOne',
    color: '#FFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    marginTop: -15,
  },

  // Platform Styles
  platformContainer: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    width: 300,
    height: 300,
  },
  wordContainer: { flexDirection: 'row', marginTop: 20 },
  slot: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderWidth: 3,
    borderColor: '#FFF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotFilled: { backgroundColor: '#FFD700', borderColor: '#FFA500' },
  slotText: {
    fontFamily: 'LilitaOne',
    color: '#FFF',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
