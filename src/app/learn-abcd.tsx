import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  BounceIn,
} from 'react-native-reanimated';

import AnimatedSprite from '@/components/AnimatedSprite';
import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import Button3D from '@/components/Button3D';
import PageLoader from '@/components/PageLoader';
import {
  BOOK_KNOW_YOUR_ALPHABET,
  SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE,
} from '@/constants/images';
import { StaticColors } from '@/constants/theme';
import { alphabetLessons } from '@/data/alphabets';
import { alphabetLessonsBn } from '@/data/alphabetsBn';
import { blueBearCharacter } from '@/data/characters/blueBear';
import { useAnimatedSprite } from '@/hooks/useAnimatedSprite';
import { playSoundEffect } from '@/utils/audioControl';
import { useTranslation } from '@/utils/i18n';
import { speakText, stopSpeaking } from '@/utils/speech';
import {
  isSpeechRecognitionSupported,
  listenForSpeech,
  stopListening,
} from '@/utils/speechRecognition';
import { triggerInteraction } from '@/utils/vibrationControl';

export default function LearnAbcdScreen() {
  const { spriteState, play } = useAnimatedSprite('idle');
  const { t } = useTranslation();
  const { lang } = useLocalSearchParams();
  const isBengaliLearning = lang === 'bengali';
  const currentAlphabetLessons = isBengaliLearning ? alphabetLessonsBn : alphabetLessons;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [hasAssetsLoaded, setHasAssetsLoaded] = useState(false);
  const isMounted = useRef(true);

  const currentLesson = currentAlphabetLessons[currentIndex % currentAlphabetLessons.length];
  const isFinished = currentIndex >= currentAlphabetLessons.length;

  useEffect(() => {
    if (isFinished) {
      playSoundEffect('win');
      stopSpeaking();
      stopListening();
    }
  }, [isFinished]);

  // Shared value for the shrinking animation
  const letterScale = useSharedValue(1);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      stopSpeaking();
      stopListening();
    };
  }, []);

  // When the letter changes, start the TTS intro (only if assets are loaded)
  useEffect(() => {
    if (!hasAssetsLoaded) return; // Wait for the loading screen to finish!

    // Make sure letter is fully visible with a bounce
    letterScale.value = withSpring(1);

    // Play the bear's talking animation (optional, but nice)
    play('markingLatterOnBoard', { loop: false }).playAfter('idle', { loop: true });

    // Speak the intro
    speakText(currentLesson.openingSpeech, {
      onDone: () => {
        if (isMounted.current) {
          handleStartListening();
        }
      },
    });
  }, [currentIndex, hasAssetsLoaded]);

  const handleStartListening = async () => {
    if (!isSpeechRecognitionSupported()) {
      return;
    }

    setIsListening(true);
    triggerInteraction('info'); // Little buzz to let them know it's listening

    try {
      const result = await listenForSpeech({
        expectedWords: currentLesson.expectedAudioKeywords,
        expectedLetter: currentLesson.letter,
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
      setIsListening(false);
    }
  };

  const handleFailure = () => {
    speakText(currentLesson.wrongSpeech);
  };

  const handleSuccess = () => {
    // Speak praise
    speakText(currentLesson.rightSpeech);
    triggerInteraction('win');

    // Animate shrink away
    letterScale.value = withTiming(0, { duration: 600 }, (finished) => {
      if (finished) {
        runOnJS(advanceLetter)();
      }
    });
  };

  const advanceLetter = useCallback(() => {
    stopSpeaking();
    setCurrentIndex((prev) => prev + 1);
  }, []);

  const animatedLetterStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: letterScale.value }],
    };
  });

  return (
    <PageLoader
      assets={[SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE]}
      overlayImage={BOOK_KNOW_YOUR_ALPHABET}
      overlayText="Preparing the Chalkboard..."
      onLoadComplete={() => setTimeout(() => setHasAssetsLoaded(true), 2000)}
    >
      <AvoidingViewScreenWrapper backgroundColor="#F7F7F7">
        {isFinished ? (
          <View
            style={[
              styles.container,
              { justifyContent: 'center', alignItems: 'center', padding: 20 },
            ]}
          >
            <Animated.View entering={BounceIn.duration(1000)} style={{ alignItems: 'center' }}>
              <Image
                source={BOOK_KNOW_YOUR_ALPHABET}
                style={{ width: 280, height: 280, marginBottom: 30 }}
                contentFit="contain"
              />
              <Text
                style={{
                  fontFamily: 'LilitaOne',
                  fontSize: 44,
                  color: '#B58600',
                  marginBottom: 10,
                  textAlign: 'center',
                }}
              >
                {t('you_did_it')}
              </Text>
              <Text
                style={{
                  fontSize: 18,
                  color: '#555',
                  marginBottom: 40,
                  textAlign: 'center',
                  fontWeight: '500',
                }}
              >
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
                containerStyle={{ width: 200, height: 60 }}
                innerStyle={{ justifyContent: 'center', alignItems: 'center' }}
              >
                <Text style={styles.btnText}>{t('go_back')}</Text>
              </Button3D>
            </Animated.View>
          </View>
        ) : (
          <>
            {/* Header */}
            <View style={styles.header}>
              <Button3D
                backgroundColor="#00D8FF"
                shadowColor="#00B5D6"
                depth={4}
                borderRadius={20}
                onPress={triggerInteraction(() => router.back(), 'click')}
                containerStyle={styles.backButtonContainer}
                innerStyle={styles.backButtonInner}
              >
                <Ionicons name="arrow-back" size={24} color="#000" />
              </Button3D>
              <Text style={styles.headerTitle}>{t('play_alphabets')}</Text>
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Top Section */}
              <View style={styles.topSection}>
                {/* Chalkboard Section */}
                <View style={styles.chalkboardContainer}>
                  <View style={styles.chalkboardGrid}>
                    <Animated.Text style={[styles.chalkboardLetterBig, animatedLetterStyle]}>
                      {currentLesson.letter.toUpperCase()}
                    </Animated.Text>
                    <Animated.Text style={[styles.chalkboardLetterSmall, animatedLetterStyle]}>
                      {currentLesson.letter.toLowerCase()}
                    </Animated.Text>
                  </View>
                </View>

                {/* Video Character Section */}
                <View style={styles.videoCharacterWrapper} pointerEvents="none">
                  <AnimatedSprite character={blueBearCharacter} {...spriteState} />
                </View>
              </View>

              {/* Main Interactive Card */}
              <View style={styles.mainCard}>
                <Animated.Text style={[styles.goldenLetter, animatedLetterStyle]}>
                  {currentLesson.letter.toUpperCase()}
                </Animated.Text>
                <View style={styles.speakButtonContainer}>
                  <Button3D
                    backgroundColor={isListening ? '#FF3B30' : '#0C7785'} // Red if listening
                    shadowColor={isListening ? '#C62828' : '#084E57'}
                    depth={6}
                    borderRadius={40}
                    onPress={() => {
                      triggerInteraction('click');
                      stopSpeaking();
                      handleStartListening(); // Manual override
                    }}
                    containerStyle={styles.speakCircleContainer}
                    innerStyle={styles.speakCircleInner}
                  >
                    <Ionicons name="mic" size={40} color="#FFF" />
                  </Button3D>
                  <Text style={styles.speakText}>
                    {isListening ? t('listening') : t('speak_now')}
                  </Text>
                </View>
              </View>

              {/* Action Buttons Row */}
              <View style={styles.actionRow}>
                <Button3D
                  backgroundColor="#00E5FF"
                  shadowColor="#0097A7"
                  depth={6}
                  borderRadius={30}
                  onPress={() => {
                    triggerInteraction('click');
                    speakText(currentLesson.hintSpeech);
                  }}
                  containerStyle={styles.actionBtnContainerRightMargin}
                  innerStyle={styles.actionBtnInner}
                >
                  <Ionicons name="volume-high" size={24} color="#000" style={styles.btnIcon} />
                  <Text style={styles.btnText}>{t('hear_letter')}</Text>
                </Button3D>

                <Button3D
                  backgroundColor="#FFD700"
                  shadowColor="#B39700"
                  depth={6}
                  borderRadius={30}
                  onPress={() => {
                    triggerInteraction('click');
                    // Trigger the animation manually as requested
                    letterScale.value = withTiming(0, { duration: 600 }, (finished) => {
                      if (finished) {
                        runOnJS(advanceLetter)();
                      }
                    });
                  }}
                  containerStyle={styles.actionBtnContainerLeftMargin}
                  innerStyle={styles.actionBtnInner}
                >
                  <Ionicons name="arrow-forward" size={24} color="#000" style={styles.btnIcon} />
                  <Text style={styles.btnText}>{t('next_letter')}</Text>
                </Button3D>
              </View>
            </ScrollView>
          </>
        )}
      </AvoidingViewScreenWrapper>
    </PageLoader>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButtonContainer: {
    width: 40,
    height: 44, // 40 + 4 depth
    marginRight: 15,
  },
  backButtonInner: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: StaticColors.BrownText,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  // Top Section
  topSection: {
    position: 'relative',
    marginBottom: 20, // Provides the space between blackboard and main card
  },
  videoCharacterWrapper: {
    position: 'absolute',
    left: -20, // Touches the absolute left edge of the screen (negating 20px padding)
    top: 60, // Touches the top of the blackboard
    bottom: 0, // Reaches through the 20px marginBottom to touch the main card
    width: 150, // Width for the character
    zIndex: 10,
  },
  videoStyle: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },

  // Chalkboard
  chalkboardContainer: {
    backgroundColor: '#3E2723', // Dark brown border
    borderRadius: 24,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
    height: 180, // Restored original fixed height
  },
  chalkboardGrid: {
    backgroundColor: '#1E3B32', // Dark green chalkboard
    borderRadius: 16,
    flex: 1, // Fill the container height
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  chalkboardLetterBig: {
    fontSize: 100,
    fontWeight: 'bold',
    color: '#FFF',
    marginRight: 15,
    textShadowColor: 'rgba(255,255,255,0.4)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  chalkboardLetterSmall: {
    fontSize: 60,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 40,
    textShadowColor: 'rgba(255,255,255,0.4)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },

  // Main Card
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  goldenLetter: {
    fontFamily: 'LilitaOne',
    fontSize: 120,
    color: '#B58600', // Golden/Brown
    textShadowColor: 'rgba(181, 134, 0, 0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 5,
    marginBottom: 10,
  },
  subtitleText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 40,
    fontWeight: '500',
  },
  speakButtonContainer: {
    alignItems: 'center',
  },
  speakCircleContainer: {
    width: 80,
    height: 86, // 80 + 6 depth
    marginBottom: 10,
  },
  speakCircleInner: {
    width: 80,
    height: 80,
  },
  speakText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0C7785',
  },

  // Action Row
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtnContainerRightMargin: {
    flex: 1,
    height: 60, // 54 inner height + 6 depth
    marginRight: 10,
  },
  actionBtnContainerLeftMargin: {
    flex: 1,
    height: 60,
    marginLeft: 10,
  },
  actionBtnInner: {
    flexDirection: 'row',
  },
  btnIcon: {
    marginRight: 8,
  },
  btnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});
