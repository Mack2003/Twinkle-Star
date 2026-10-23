import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  BounceIn,
  runOnJS,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import AnimatedSprite from '@/components/AnimatedSprite';
import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import Button3D from '@/components/Button3D';
import PageLoader from '@/components/PageLoader';
import {
  PENCIL_DRAW_YOUR_ALPHABET,
  SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE,
} from '@/constants/images';
import { StaticColors } from '@/constants/theme';
import { blueBearCharacter } from '@/data/characters/blueBear';
import { traceLetterLevels } from '@/data/trace-letters';
import { traceLetterLevelsBn } from '@/data/traceLettersBn';
import { useAnimatedSprite } from '@/hooks/useAnimatedSprite';
import { playSoundEffect } from '@/utils/audioControl';
import { useTranslation } from '@/utils/i18n';
import { speakText, stopSpeaking } from '@/utils/speech';
import { triggerInteraction, triggerVibration } from '@/utils/vibrationControl';

export default function TraceLetterScreen() {
  const { spriteState, play } = useAnimatedSprite('idle');
  const { t } = useTranslation();
  const { lang } = useLocalSearchParams();
  const isBengaliLearning = lang === 'bengali';
  const currentLevels = isBengaliLearning ? traceLetterLevelsBn : traceLetterLevels;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasAssetsLoaded, setHasAssetsLoaded] = useState(false);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  const isMounted = useRef(true);

  const currentLevel = currentLevels[currentIndex % currentLevels.length];
  const isFinished = currentIndex >= currentLevels.length;

  const [drawnPoints, setDrawnPoints] = useState<{ x: number; y: number }[]>([]);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // Track which dots are connected (0 = false, 1 = true)
  const connectedDots = useSharedValue<number[]>([]);

  useEffect(() => {
    if (isFinished) {
      playSoundEffect('win');
      stopSpeaking();
    }
  }, [isFinished]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      stopSpeaking();
    };
  }, []);

  // When level changes, reset state
  useEffect(() => {
    if (!hasAssetsLoaded || isFinished) return;

    setIsLevelComplete(false);
    setDrawnPoints([]);
    lastPoint.current = null;
    // Initialize connected dots array with 0s
    connectedDots.value = Array(currentLevel.dots.length).fill(0);

    play('markingLatterOnBoard', { loop: false }).playAfter('idle', { loop: true });

    speakText(currentLevel.startSpeech);
  }, [currentIndex, hasAssetsLoaded, currentLevel]);

  const handleFailure = useCallback(() => {
    if (isLevelComplete) return; // don't fail if they already won
    triggerVibration('error');
    speakText(currentLevel.wrongSpeech);
    // Reset dots and drawing
    connectedDots.value = Array(currentLevel.dots.length).fill(0);
    setDrawnPoints([]);
    lastPoint.current = null;
  }, [currentLevel, isLevelComplete]);

  const advanceLetter = useCallback(() => {
    stopSpeaking();
    setCurrentIndex((prev) => prev + 1);
  }, []);

  const handleSuccess = useCallback(() => {
    if (isLevelComplete) return;
    setIsLevelComplete(true);
    triggerInteraction('win');
    setTimeout(() => {
      speakText(currentLevel.successSpeech).then(() => {
        advanceLetter();
      });
    }, 700);
    play('idle', { loop: true });
  }, [currentLevel, isLevelComplete, advanceLetter, play]);

  const addPoint = useCallback((x: number, y: number) => {
    if (lastPoint.current) {
      const dx = x - lastPoint.current.x;
      const dy = y - lastPoint.current.y;
      if (Math.sqrt(dx * dx + dy * dy) < 5) return; // Throttle to every 5px
    }
    lastPoint.current = { x, y };
    setDrawnPoints((prev) => [...prev, { x, y }]);
  }, []);

  const handleVerify = useCallback(() => {
    if (isLevelComplete) return;
    const allConnected = connectedDots.value.every((v) => v === 1);
    if (allConnected) {
      handleSuccess();
    } else {
      handleFailure();
    }
  }, [isLevelComplete, connectedDots, handleSuccess, handleFailure]);

  const gesture = Gesture.Pan()
    .onUpdate((event) => {
      if (isLevelComplete) return;

      const x = event.x;
      const y = event.y;

      runOnJS(addPoint)(x, y);

      const hitRadius = 20; // Reduced radius so they have to actually touch the dot
      const newDots = [...connectedDots.value];

      for (let i = 0; i < currentLevel.dots.length; i++) {
        const dot = currentLevel.dots[i];
        if (newDots[i] === 0) {
          const dist = Math.sqrt(Math.pow(x - dot.x, 2) + Math.pow(y - dot.y, 2));
          if (dist < hitRadius) {
            newDots[i] = 1;
            // Removed click sound on dot hit so it doesn't get annoying with dense dots
          }
        }
      }

      connectedDots.value = newDots;
    })
    .onEnd(() => {
      if (!isLevelComplete) {
        const allConnected = connectedDots.value.every((v) => v === 1);
        if (allConnected) {
          runOnJS(handleVerify)();
        }
      }
    });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PageLoader
        assets={[SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE]}
        overlayImage={PENCIL_DRAW_YOUR_ALPHABET}
        overlayText={t('preparing_the_canvas')}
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
                  source={PENCIL_DRAW_YOUR_ALPHABET}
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
                  {t('you_finished_tracing_all')}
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
                <Text style={styles.headerTitle}>{t('trace_letters')}</Text>
              </View>

              <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
              >
                {/* Top Section */}
                <View style={styles.topSection}>
                  <View style={styles.chalkboardContainer}>
                    <View style={styles.chalkboardGrid}>
                      <Text style={styles.chalkboardLetterBig}>
                        {currentLevel.letter.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.videoCharacterWrapper} pointerEvents="none">
                    <AnimatedSprite character={blueBearCharacter} {...spriteState} />
                  </View>
                </View>

                {/* Main Interactive Canvas */}
                <View style={styles.mainCard}>
                  <Text style={styles.subtitleText}>{t('trace_the_letter_without_lifting')}</Text>

                  <GestureDetector gesture={gesture}>
                    <View style={styles.canvasContainer}>
                      {/* Render the drawing trail */}
                      {drawnPoints.map((point, index) => (
                        <View
                          key={`point-${index}`}
                          style={[styles.trailPoint, { left: point.x - 12, top: point.y - 12 }]}
                        />
                      ))}

                      {/* Validation dots (permanent checkpoints) */}
                      {currentLevel.dots.map((dot, index) => {
                        return (
                          <TraceDot
                            key={`dot-${index}`}
                            x={dot.x}
                            y={dot.y}
                            index={index}
                            connectedDots={connectedDots}
                          />
                        );
                      })}
                    </View>
                  </GestureDetector>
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
                      speakText(currentLevel.hintSpeech);
                    }}
                    containerStyle={styles.actionBtnContainerRightMargin}
                    innerStyle={styles.actionBtnInner}
                  >
                    <Ionicons name="volume-high" size={24} color="#000" style={styles.btnIcon} />
                    <Text style={styles.btnText}>{t('hear_letter')}</Text>
                  </Button3D>

                  <Button3D
                    backgroundColor="#FF9800"
                    shadowColor="#F57C00"
                    depth={6}
                    borderRadius={30}
                    onPress={() => {
                      triggerInteraction('click');
                      handleVerify();
                    }}
                    containerStyle={styles.actionBtnContainerLeftMargin}
                    innerStyle={styles.actionBtnInner}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color="#FFF"
                      style={styles.btnIcon}
                    />
                    <Text style={[styles.btnText, { color: '#FFF' }]}>{t('verify_drawing')}</Text>
                  </Button3D>
                </View>
              </ScrollView>
            </>
          )}
        </AvoidingViewScreenWrapper>
      </PageLoader>
    </GestureHandlerRootView>
  );
}

function TraceDot({
  x,
  y,
  index,
  connectedDots,
}: {
  x: number;
  y: number;
  index: number;
  connectedDots: SharedValue<number[]>;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    const isConnected = connectedDots.value[index] === 1;
    return {
      backgroundColor: isConnected ? '#4CAF50' : '#FF5252',
      transform: [{ scale: isConnected ? 1.5 : 1 }],
    };
  });

  return <Animated.View style={[styles.dot, { left: x - 15, top: y - 15 }, animatedStyle]} />;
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
    height: 44,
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
    marginBottom: 20,
  },
  videoCharacterWrapper: {
    position: 'absolute',
    left: -20,
    top: 60,
    bottom: 0,
    width: 150,
    zIndex: 10,
  },
  chalkboardContainer: {
    backgroundColor: '#3E2723',
    borderRadius: 24,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
    height: 180,
  },
  chalkboardGrid: {
    backgroundColor: '#1E3B32',
    borderRadius: 16,
    flex: 1,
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
    textShadowColor: 'rgba(255,255,255,0.4)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },

  // Main Card
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  subtitleText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 20,
    fontWeight: '500',
    textAlign: 'center',
  },
  canvasContainer: {
    width: 300,
    height: 300,
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  dot: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
    zIndex: 5,
  },
  trailPoint: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2196F3',
    zIndex: 10,
  },

  // Action Row
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtnContainerRightMargin: {
    flex: 1,
    height: 60,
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
  },
});
