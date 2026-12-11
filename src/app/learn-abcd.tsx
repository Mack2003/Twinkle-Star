import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import Animated, {
  BounceIn,
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import AnimatedSprite from '@/components/AnimatedSprite';
import Button3D from '@/components/Button3D';
import LetterNavArrowButton from '@/components/LetterNavArrowButton';
import PageLoader from '@/components/PageLoader';
import {
  BENGALI_LETTERS_BACKGROUND,
  BOOK_KNOW_YOUR_ALPHABET,
  DRAW_PAINT_BOARD_CUTOUT,
  ENGLISH_LETTERS_BACKGROUND,
  SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE,
} from '@/constants/images';
import { SOUND_CHILDREN_YEAH_SOUND_ONWINE } from '@/constants/sound-effects';
import { AppFonts, StaticColors } from '@/constants/theme';
import { alphabetLessons, LessonSpriteConfig } from '@/data/alphabets';
import { alphabetLessonsBn } from '@/data/alphabetsBn';
import { blueBearCharacter } from '@/data/characters/blueBear';
import { useAnimatedSprite } from '@/hooks/useAnimatedSprite';
import { useSettingsStore } from '@/store/settingsStore';
import {
  playSoundEffect,
  preloadAudioAssets,
  prepareSyncedAudioPlayback,
  stopSoundEffect,
  SyncedAudioSession,
} from '@/utils/audioControl';
import { useTranslation } from '@/utils/i18n';
import {
  lockLandscapeOrientation,
  schedulePortraitOrientationRestore,
} from '@/utils/orientationLock';
import { speakText, stopSpeaking } from '@/utils/speech';
import {
  isSpeechRecognitionSupported,
  listenForSpeech,
  stopListening,
} from '@/utils/speechRecognition';
import { triggerInteraction } from '@/utils/vibrationControl';

const DEFAULT_REWARD_SPRITE: LessonSpriteConfig = {
  character: blueBearCharacter,
  idleAnimation: 'idle',
  rewardAnimation: 'markingLatterOnBoard',
  rewardAudio: SOUND_CHILDREN_YEAH_SOUND_ONWINE,
};

export default function LearnAbcdScreen() {
  const { width, height } = useWindowDimensions();
  const { spriteState, play } = useAnimatedSprite('idle');
  const { t } = useTranslation();
  const { lang, index } = useLocalSearchParams<{ lang?: string; index?: string }>();
  const learningLanguage = useSettingsStore((s) => s.learningLanguage);

  const isBengaliLearning =
    lang === 'bengali' || (lang !== 'english' && learningLanguage === 'bengali');
  const backgroundImage = isBengaliLearning
    ? BENGALI_LETTERS_BACKGROUND
    : ENGLISH_LETTERS_BACKGROUND;
  const currentAlphabetLessons = isBengaliLearning ? alphabetLessonsBn : alphabetLessons;

  const parsedStartIndex = index ? Number.parseInt(index, 10) : 0;
  const initialIndex =
    Number.isFinite(parsedStartIndex) &&
    parsedStartIndex >= 0 &&
    parsedStartIndex < currentAlphabetLessons.length
      ? parsedStartIndex
      : 0;

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isListening, setIsListening] = useState(false);
  const [hasAssetsLoaded, setHasAssetsLoaded] = useState(false);
  const [isRewardActive, setIsRewardActive] = useState(false);
  const [isRewardPlaying, setIsRewardPlaying] = useState(false);
  const isMounted = useRef(true);

  const currentLesson = currentAlphabetLessons[currentIndex % currentAlphabetLessons.length];
  const isFinished = currentIndex >= currentAlphabetLessons.length;

  const activeRewardSprite = currentLesson.rewardSprite ?? DEFAULT_REWARD_SPRITE;
  const activeRewardAudioRef = useRef<number | undefined>(activeRewardSprite.rewardAudio);

  useEffect(() => {
    activeRewardAudioRef.current = activeRewardSprite.rewardAudio;
  }, [activeRewardSprite.rewardAudio]);
  const { spriteState: rewardSpriteState, play: playReward } = useAnimatedSprite(
    activeRewardSprite.idleAnimation,
  );
  const successTrackerRef = useRef<{
    lessonIndex: number;
    shrinkDone: boolean;
    rewardAnimDone: boolean;
    audioDone: boolean;
    spriteReady: boolean;
    audioSession: SyncedAudioSession | null;
    startedPlayback: boolean;
    advanced: boolean;
  } | null>(null);

  // Lock screen to horizontal/landscape while practicing alphabets and restore portrait on exit
  useFocusEffect(
    useCallback(() => {
      lockLandscapeOrientation();
      return () => {
        schedulePortraitOrientationRestore();
      };
    }, []),
  );

  useEffect(() => {
    if (isFinished) {
      playSoundEffect('win');
      stopSpeaking();
      stopListening();
    }
  }, [isFinished]);

  // Shared value for the shrinking animation
  const letterScale = useSharedValue(1);
  // Shared value for gentle GPU-only breathing pulse on the top-right drawing shortcut image
  const traceImagePulse = useSharedValue(1);

  useEffect(() => {
    if (!hasAssetsLoaded || isFinished || isRewardActive) {
      cancelAnimation(traceImagePulse);
      traceImagePulse.value = 1;
      return;
    }

    traceImagePulse.value = withRepeat(
      withSequence(
        withTiming(1.13, { duration: 750, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.94, { duration: 750, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );

    return () => {
      cancelAnimation(traceImagePulse);
    };
  }, [hasAssetsLoaded, isFinished, isRewardActive, traceImagePulse]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      successTrackerRef.current?.audioSession?.cancel();
      successTrackerRef.current = null;
      stopSpeaking();
      stopListening();
      if (activeRewardAudioRef.current !== undefined) {
        stopSoundEffect(activeRewardAudioRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const rewardAudioAssets = Array.from(
      new Set(
        currentAlphabetLessons
          .map((lesson) => lesson.rewardSprite?.rewardAudio)
          .filter((audio): audio is number => typeof audio === 'number'),
      ),
    );
    if (rewardAudioAssets.length > 0) {
      void preloadAudioAssets(rewardAudioAssets);
    }
  }, [currentAlphabetLessons]);

  const stepLetter = useCallback((delta: 1 | -1) => {
    successTrackerRef.current?.audioSession?.cancel();
    successTrackerRef.current = null;
    setIsRewardPlaying(false);
    setIsRewardActive(false);
    stopSpeaking();
    stopListening();
    if (activeRewardAudioRef.current !== undefined) {
      stopSoundEffect(activeRewardAudioRef.current);
    }
    setCurrentIndex((prev) => Math.max(0, prev + delta));
  }, []);

  const advanceLetter = useCallback(() => {
    stepLetter(1);
  }, [stepLetter]);

  const hasPreviousLetter = currentIndex > 0;
  const hasNextLetter = currentIndex < currentAlphabetLessons.length - 1;
  const prevDisplayLetter = hasPreviousLetter
    ? currentAlphabetLessons[currentIndex - 1].letter
    : currentLesson.letter;
  const nextDisplayLetter = hasNextLetter
    ? currentAlphabetLessons[currentIndex + 1].letter
    : currentLesson.letter;

  const handleManualStep = useCallback(
    (delta: 1 | -1) => {
      if ((delta === -1 && !hasPreviousLetter) || (delta === 1 && !hasNextLetter)) {
        return;
      }
      triggerInteraction('click');
      letterScale.value = withTiming(0, { duration: 450 }, (finished) => {
        if (finished) {
          runOnJS(stepLetter)(delta);
        }
      });
    },
    [hasNextLetter, hasPreviousLetter, letterScale, stepLetter],
  );

  const tryAdvanceAfterReward = useCallback(
    (lessonIndex: number) => {
      const tracker = successTrackerRef.current;
      if (
        tracker &&
        tracker.lessonIndex === lessonIndex &&
        tracker.shrinkDone &&
        tracker.rewardAnimDone &&
        tracker.audioDone &&
        !tracker.advanced &&
        isMounted.current
      ) {
        tracker.advanced = true;
        advanceLetter();
      }
    },
    [advanceLetter],
  );

  const tryLaunchSyncedCelebration = useCallback((lessonIndex: number) => {
    const tracker = successTrackerRef.current;
    if (
      !tracker ||
      tracker.lessonIndex !== lessonIndex ||
      tracker.startedPlayback ||
      !tracker.spriteReady ||
      !isMounted.current
    ) {
      return;
    }

    if (activeRewardAudioRef.current !== undefined && !tracker.audioSession) {
      return;
    }

    tracker.startedPlayback = true;
    setIsRewardPlaying(true);
    tracker.audioSession?.start();
  }, []);

  const handleRewardTextureReady = useCallback(() => {
    const tracker = successTrackerRef.current;
    if (!tracker) return;
    tracker.spriteReady = true;
    tryLaunchSyncedCelebration(tracker.lessonIndex);
  }, [tryLaunchSyncedCelebration]);

  const markShrinkComplete = useCallback(
    (lessonIndex: number) => {
      const tracker = successTrackerRef.current;
      if (tracker && tracker.lessonIndex === lessonIndex) {
        tracker.shrinkDone = true;
        tryAdvanceAfterReward(lessonIndex);
      }
    },
    [tryAdvanceAfterReward],
  );

  const handleFailure = useCallback(() => {
    speakText(currentLesson.wrongSpeech);
  }, [currentLesson.wrongSpeech]);

  const handleSuccess = useCallback(() => {
    const hasCustomRewardAudio = currentLesson.rewardSprite?.rewardAudio !== undefined;
    if (!hasCustomRewardAudio) {
      speakText(currentLesson.rightSpeech);
    }
    triggerInteraction('win');

    const lessonIndex = currentIndex;
    const animConfig = activeRewardSprite.character.animations[activeRewardSprite.rewardAnimation];
    const cols = animConfig?.columns ?? activeRewardSprite.character.defaultColumns;
    const rows = animConfig?.rows ?? activeRewardSprite.character.defaultRows;
    const startFrame = animConfig?.startFrame ?? 0;
    const endFrame = animConfig?.endFrame ?? cols * rows - 1;
    const frameCount = Math.max(1, endFrame - startFrame + 1);
    const configuredFps = Math.max(0.5, animConfig?.fps ?? activeRewardSprite.character.defaultFps);
    const targetTripDurationSec = frameCount / configuredFps;
    const hasAudio = activeRewardSprite.rewardAudio !== undefined;

    successTrackerRef.current?.audioSession?.cancel();
    successTrackerRef.current = {
      lessonIndex,
      shrinkDone: false,
      rewardAnimDone: false,
      audioDone: !hasAudio,
      spriteReady: false,
      audioSession: null,
      startedPlayback: false,
      advanced: false,
    };

    // Mount the reward sprite paused on frame 0 while audio prepares so both start together
    setIsRewardPlaying(false);
    setIsRewardActive(true);
    playReward(activeRewardSprite.rewardAnimation, {
      loop: false,
      fps: configuredFps,
      onComplete: () => {
        if (successTrackerRef.current?.lessonIndex === lessonIndex) {
          successTrackerRef.current.rewardAnimDone = true;
          tryAdvanceAfterReward(lessonIndex);
        }
      },
    });

    if (hasAudio && activeRewardSprite.rewardAudio !== undefined) {
      void prepareSyncedAudioPlayback(activeRewardSprite.rewardAudio, targetTripDurationSec, () => {
        if (successTrackerRef.current?.lessonIndex === lessonIndex) {
          successTrackerRef.current.audioDone = true;
          tryAdvanceAfterReward(lessonIndex);
        }
      }).then((session) => {
        const tracker = successTrackerRef.current;
        if (!tracker || tracker.lessonIndex !== lessonIndex || !isMounted.current) {
          session.cancel();
          return;
        }

        const effectiveFps =
          session.effectiveDurationSec > 0
            ? frameCount / session.effectiveDurationSec
            : configuredFps;

        if (Math.abs(effectiveFps - configuredFps) > 0.01) {
          playReward(activeRewardSprite.rewardAnimation, {
            loop: false,
            fps: effectiveFps,
            onComplete: () => {
              if (successTrackerRef.current?.lessonIndex === lessonIndex) {
                successTrackerRef.current.rewardAnimDone = true;
                tryAdvanceAfterReward(lessonIndex);
              }
            },
          });
        }

        tracker.audioSession = session;
        tryLaunchSyncedCelebration(lessonIndex);
      });
    } else {
      tryLaunchSyncedCelebration(lessonIndex);
    }

    letterScale.value = withTiming(0, { duration: 600 }, (finished) => {
      if (finished) {
        runOnJS(markShrinkComplete)(lessonIndex);
      }
    });
  }, [
    activeRewardSprite.character,
    activeRewardSprite.rewardAnimation,
    activeRewardSprite.rewardAudio,
    currentIndex,
    currentLesson.rewardSprite?.rewardAudio,
    currentLesson.rightSpeech,
    letterScale,
    markShrinkComplete,
    playReward,
    tryAdvanceAfterReward,
    tryLaunchSyncedCelebration,
  ]);

  const handleStartListening = useCallback(async () => {
    if (!isSpeechRecognitionSupported()) {
      return;
    }

    setIsListening(true);
    triggerInteraction('info');

    try {
      const result = await listenForSpeech({
        expectedWords: currentLesson.expectedAudioKeywords,
        expectedLetter: currentLesson.letter,
        lang: isBengaliLearning ? 'bn-IN' : 'en-US',
        cooldownMs: 3000,
      });
      const spokenText = result.toLowerCase();
      const targetLetter = currentLesson.letter.toLowerCase();

      const isCorrect =
        currentLesson.expectedAudioKeywords.some((keyword) =>
          spokenText.includes(keyword.toLowerCase()),
        ) || spokenText.split(/\s+/).some((word) => word.startsWith(targetLetter));

      if (isCorrect) {
        handleSuccess();
      } else {
        handleFailure();
      }
    } catch (e) {
      console.warn('Speech recognition failed or timed out', e);
      handleFailure();
    } finally {
      if (isMounted.current) {
        setIsListening(false);
      }
    }
  }, [
    currentLesson.expectedAudioKeywords,
    currentLesson.letter,
    handleFailure,
    handleSuccess,
    isBengaliLearning,
  ]);

  // When the letter changes, start the TTS intro and ensure only the center bear animates
  useEffect(() => {
    if (!hasAssetsLoaded || isFinished) return;

    letterScale.value = withSpring(1);
    play('markingLatterOnBoard', { loop: false }).playAfter('idle', { loop: true });

    speakText(currentLesson.openingSpeech, {
      onDone: () => {
        if (isMounted.current) {
          void handleStartListening();
        }
      },
    });
  }, [
    currentIndex,
    hasAssetsLoaded,
    isFinished,
    currentLesson.openingSpeech,
    handleStartListening,
    letterScale,
    play,
  ]);

  const animatedLetterStyle = useAnimatedStyle(() => ({
    transform: [{ scale: letterScale.value }],
  }));

  const animatedTraceImageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: traceImagePulse.value }],
  }));

  const usableWidth = Math.max(320, width - 20);
  const bearWidth = 140;
  const stageHeight = Math.max(142, Math.min(height * 0.44, 188));
  const maxRightStageWidth = Math.max(165, Math.floor((usableWidth - bearWidth) * (1 / 2.65)) - 10);
  const chalkboardWidth = Math.min(maxRightStageWidth, 240);
  const traceShortcutWidth = Math.round(chalkboardWidth * 0.6);
  const traceShortcutHeight = Math.round(stageHeight * 0.4);
  const traceImageSize = Math.round((traceShortcutHeight - 5) * 0.78);
  const letterFontSize = Math.round(stageHeight * 0.48);
  const smallLetterFontSize = Math.round(stageHeight * 0.33);

  const rewardAnimConfig =
    activeRewardSprite.character.animations[activeRewardSprite.idleAnimation] ??
    activeRewardSprite.character.animations[activeRewardSprite.rewardAnimation];
  const baseRewardW =
    rewardAnimConfig?.frameWidth ??
    activeRewardSprite.character.defaultFrameWidth ??
    activeRewardSprite.character.defaultDisplayWidth;
  const baseRewardH =
    rewardAnimConfig?.frameHeight ??
    activeRewardSprite.character.defaultFrameHeight ??
    activeRewardSprite.character.defaultDisplayHeight;
  const maxRewardWidth = Math.round(width * 0.35);
  const maxRewardHeight = Math.round(height * 0.68);
  const rewardScale = Math.min(maxRewardWidth / baseRewardW, maxRewardHeight / baseRewardH);
  const rewardSpriteWidth = Math.round(baseRewardW * rewardScale);
  const rewardSpriteHeight = Math.round(baseRewardH * rewardScale);

  const loaderAssets = Array.from(
    new Set([
      SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE,
      DRAW_PAINT_BOARD_CUTOUT,
      backgroundImage,
      ...currentAlphabetLessons.flatMap((lesson) =>
        lesson.rewardSprite
          ? Object.values(lesson.rewardSprite.character.animations).map((anim) => anim.source)
          : [],
      ),
    ]),
  );

  return (
    <PageLoader
      assets={loaderAssets}
      overlayImage={BOOK_KNOW_YOUR_ALPHABET}
      overlayText="Preparing the Chalkboard..."
      onLoadComplete={() => setTimeout(() => setHasAssetsLoaded(true), 1200)}
    >
      <View style={styles.root}>
        <Image source={backgroundImage} style={StyleSheet.absoluteFill} contentFit="cover" />

        <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
          {/* Top Corner Back Button, Compact Pill & Top-Right Trace Shortcut */}
          <View style={styles.topCornerRow}>
            <View style={styles.topLeftGroup}>
              <Button3D
                backgroundColor="#00D8FF"
                shadowColor="#00B5D6"
                depth={4}
                borderRadius={22}
                onPress={triggerInteraction(() => router.back(), 'click')}
                containerStyle={styles.backButtonContainer}
                innerStyle={styles.backButtonInner}
              >
                <Ionicons name="arrow-back" size={24} color="#000" />
              </Button3D>

              {!isFinished && (
                <View style={styles.headerPill}>
                  <Text style={styles.headerTitle}>{t('play_alphabets')}</Text>
                  <View style={styles.progressBadge}>
                    <Text style={styles.progressText}>
                      {currentIndex + 1} / {currentAlphabetLessons.length}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {!isFinished && (
              <Button3D
                backgroundColor="#FFF8E1"
                shadowColor="#E0C370"
                depth={5}
                borderRadius={24}
                onPress={() => {
                  triggerInteraction('click');
                  stopSpeaking();
                  stopListening();
                  if (activeRewardAudioRef.current !== undefined) {
                    stopSoundEffect(activeRewardAudioRef.current);
                  }
                  router.push({
                    pathname: '/games/trace-letter',
                    params: {
                      lang: isBengaliLearning ? 'bengali' : 'english',
                      index: String(currentIndex),
                    },
                  });
                }}
                containerStyle={[
                  styles.traceShortcutContainer,
                  { width: traceShortcutWidth, height: traceShortcutHeight },
                ]}
                innerStyle={styles.traceShortcutInner}
              >
                <Animated.View style={animatedTraceImageStyle}>
                  <Image
                    source={DRAW_PAINT_BOARD_CUTOUT}
                    style={{ width: traceImageSize, height: traceImageSize }}
                    contentFit="contain"
                  />
                </Animated.View>
                <View style={styles.traceShortcutBadge}>
                  <Text style={styles.traceShortcutLetter} numberOfLines={1}>
                    {currentLesson.letter}
                  </Text>
                </View>
              </Button3D>
            )}
          </View>

          {isFinished ? (
            <View style={styles.finishedWrapper}>
              <Animated.View entering={BounceIn.duration(900)} style={styles.finishedCard}>
                <Image
                  source={BOOK_KNOW_YOUR_ALPHABET}
                  style={styles.finishedImage}
                  contentFit="contain"
                />
                <View style={styles.finishedTextColumn}>
                  <Text style={styles.finishedTitle}>{t('you_did_it')}</Text>
                  <Text style={styles.finishedSubtitle}>
                    {t('you_finished_the_entire_alphabet')}
                  </Text>
                  <Button3D
                    backgroundColor="#00D8FF"
                    shadowColor="#00B5D6"
                    depth={6}
                    borderRadius={30}
                    onPress={() => {
                      triggerInteraction('click');
                      router.back();
                    }}
                    containerStyle={styles.goBackContainer}
                    innerStyle={styles.goBackInner}
                  >
                    <Text style={styles.btnText}>{t('go_back')}</Text>
                  </Button3D>
                </View>
              </Animated.View>
            </View>
          ) : (
            <>
              {/* Center Horizontal Stage: Bear Standing Above Hear Letter + Shrunk Board Shifted Right */}
              <View style={styles.centerStage}>
                <View style={styles.stageSideSpacer} />

                <View style={[styles.bearWrapper, { width: bearWidth }]} pointerEvents="none">
                  <AnimatedSprite
                    character={blueBearCharacter}
                    displayWidth={bearWidth}
                    displayHeight={bearWidth}
                    {...spriteState}
                    playing={spriteState.playing && !isRewardActive}
                  />
                </View>

                <View style={styles.rightBoardZone}>
                  <View
                    style={[
                      styles.chalkboardContainer,
                      { width: chalkboardWidth, height: stageHeight },
                    ]}
                  >
                    <View style={styles.chalkboardGrid}>
                      {isBengaliLearning ? (
                        <Animated.Text
                          style={[
                            styles.chalkboardLetterBig,
                            { fontSize: letterFontSize },
                            animatedLetterStyle,
                          ]}
                        >
                          {currentLesson.letter}
                        </Animated.Text>
                      ) : (
                        <>
                          <Animated.Text
                            style={[
                              styles.chalkboardLetterBig,
                              { fontSize: letterFontSize },
                              animatedLetterStyle,
                            ]}
                          >
                            {currentLesson.letter.toUpperCase()}
                          </Animated.Text>
                          <Animated.Text
                            style={[
                              styles.chalkboardLetterSmall,
                              { fontSize: smallLetterFontSize },
                              animatedLetterStyle,
                            ]}
                          >
                            {currentLesson.letter.toLowerCase()}
                          </Animated.Text>
                        </>
                      )}
                    </View>
                  </View>
                </View>
              </View>

              {/* Bottom Line Action Buttons */}
              <View style={styles.bottomActionRow}>
                <Button3D
                  backgroundColor={isListening ? '#FF3B30' : '#0C7785'}
                  shadowColor={isListening ? '#C62828' : '#084E57'}
                  depth={6}
                  borderRadius={28}
                  onPress={() => {
                    triggerInteraction('click');
                    stopSpeaking();
                    void handleStartListening();
                  }}
                  containerStyle={styles.bottomBtnContainer}
                  innerStyle={styles.bottomBtnInner}
                >
                  <Ionicons name="mic" size={22} color="#FFF" style={styles.btnIcon} />
                  <Text style={styles.speakBtnText} numberOfLines={1}>
                    {isListening ? t('listening') : t('speak_now')}
                  </Text>
                </Button3D>

                <Button3D
                  backgroundColor="#00E5FF"
                  shadowColor="#0097A7"
                  depth={6}
                  borderRadius={28}
                  onPress={() => {
                    triggerInteraction('click');
                    speakText(currentLesson.hintSpeech);
                  }}
                  containerStyle={styles.bottomBtnContainer}
                  innerStyle={styles.bottomBtnInner}
                >
                  <Ionicons name="volume-high" size={22} color="#000" style={styles.btnIcon} />
                  <Text style={styles.btnText} numberOfLines={1}>
                    {t('hear_letter')}
                  </Text>
                </Button3D>

                <LetterNavArrowButton
                  direction="prev"
                  letter={prevDisplayLetter}
                  disabled={!hasPreviousLetter}
                  onPress={() => handleManualStep(-1)}
                />

                <LetterNavArrowButton
                  direction="next"
                  letter={nextDisplayLetter}
                  disabled={!hasNextLetter}
                  onPress={() => handleManualStep(1)}
                />
              </View>
            </>
          )}
        </SafeAreaView>

        {/* Left-Side Per-Letter Reward Sprite: mounted and animated ONLY on correct pronunciation */}
        {!isFinished && isRewardActive && (
          <View style={[StyleSheet.absoluteFill, styles.leftRewardOverlay]} pointerEvents="none">
            <AnimatedSprite
              character={activeRewardSprite.character}
              displayWidth={rewardSpriteWidth}
              displayHeight={rewardSpriteHeight}
              {...rewardSpriteState}
              playing={rewardSpriteState.playing && isRewardPlaying}
              onReady={handleRewardTextureReady}
            />
          </View>
        )}
      </View>
    </PageLoader>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#E8F6E8',
  },
  leftRewardOverlay: {
    left: 0,
    bottom: 0,
    zIndex: 50,
    elevation: 20,
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  topCornerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginLeft: -2,
    marginTop: -2,
  },
  topLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  traceShortcutContainer: {
    flexShrink: 0,
  },
  traceShortcutInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    gap: 8,
    borderWidth: 2.5,
    borderColor: '#FFE082',
  },
  traceShortcutBadge: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: 7,
    borderRadius: 14,
    backgroundColor: '#FF9800',
    justifyContent: 'center',
    alignItems: 'center',
  },
  traceShortcutLetter: {
    fontFamily: AppFonts.Mogra,
    fontWeight: 'normal',
    fontSize: 19,
    color: '#FFFFFF',
    lineHeight: 24,
  },
  backButtonContainer: {
    width: 40,
    height: 44,
    marginRight: 8,
  },
  backButtonInner: {
    width: 40,
    height: 40,
  },
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 5,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: StaticColors.BrownText,
  },
  progressBadge: {
    backgroundColor: '#FFE89E',
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 12,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7A5700',
  },
  centerStage: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  stageSideSpacer: {
    flex: 1.65,
  },
  bearWrapper: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: -8,
    zIndex: 2,
  },
  rightBoardZone: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    paddingLeft: 8,
    paddingBottom: 10,
  },
  chalkboardContainer: {
    backgroundColor: '#3E2723',
    borderRadius: 24,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 6,
  },
  chalkboardGrid: {
    backgroundColor: '#1E3B32',
    borderRadius: 16,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 16,
  },
  chalkboardLetterBig: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(255,255,255,0.38)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  chalkboardLetterSmall: {
    fontWeight: 'bold',
    color: '#FFF6D6',
    marginLeft: 14,
    marginTop: 18,
    textShadowColor: 'rgba(255,255,255,0.32)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 8,
  },
  bottomActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 12,
  },
  bottomBtnContainer: {
    flex: 1,
    maxWidth: 220,
    height: 58,
  },
  bottomBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  btnIcon: {
    marginRight: 8,
  },
  btnText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000',
  },
  speakBtnText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  finishedWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  finishedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 28,
    padding: 20,
    gap: 24,
    maxWidth: 620,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
  },
  finishedImage: {
    width: 150,
    height: 150,
  },
  finishedTextColumn: {
    alignItems: 'flex-start',
    maxWidth: 320,
  },
  finishedTitle: {
    fontFamily: 'LilitaOne',
    fontSize: 34,
    color: '#B58600',
    marginBottom: 6,
  },
  finishedSubtitle: {
    fontSize: 15,
    color: '#444',
    fontWeight: '500',
    marginBottom: 18,
  },
  goBackContainer: {
    width: 170,
    height: 56,
  },
  goBackInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
