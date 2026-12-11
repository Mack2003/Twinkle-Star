import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import {
  Canvas,
  Image as SkiaImage,
  Line as SkiaLine,
  Path as SkiaPath,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { BounceIn, runOnJS } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import AnimatedSprite from '@/components/AnimatedSprite';
import Button3D from '@/components/Button3D';
import HomeBackgroundWatermark from '@/components/HomeBackgroundWatermark';
import LetterNavArrowButton from '@/components/LetterNavArrowButton';
import PageLoader from '@/components/PageLoader';
import PureBengaliMarkSvg, { isPureBengaliMark } from '@/components/PureBengaliMarkSvg';
import {
  PENCIL_DRAW_YOUR_ALPHABET,
  SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE,
} from '@/constants/images';
import { AppFonts, Colors, StaticColors, ThemeMode } from '@/constants/theme';
import { blueBearCharacter } from '@/data/characters/blueBear';
import { traceLetterLevels } from '@/data/trace-letters';
import { traceLetterLevelsBn } from '@/data/traceLettersBn';
import { useAnimatedSprite } from '@/hooks/useAnimatedSprite';
import { useSettingsStore } from '@/store/settingsStore';
import { playSoundEffect } from '@/utils/audioControl';
import { useTranslation } from '@/utils/i18n';
import {
  lockLandscapeOrientation,
  schedulePortraitOrientationRestore,
} from '@/utils/orientationLock';
import { speakText, stopSpeaking } from '@/utils/speech';
import {
  evaluateLetterTrace,
  getOrCreateTraceLetterGuide,
  TracePoint,
} from '@/utils/traceVerification';
import { triggerInteraction, triggerVibration } from '@/utils/vibrationControl';

interface ColoredStroke {
  points: TracePoint[];
  color: string;
}

const TRACE_COLORS = ['#2196F3', '#FF5252', '#4CAF50', '#FF9800', '#9C27B0', '#2B1800'] as const;

const BRUSH_STROKE_WIDTH = 20;

function buildSkiaPath(points: TracePoint[]) {
  const path = Skia.Path.Make();
  if (points.length === 0) return path;

  path.moveTo(points[0].x, points[0].y);
  if (points.length === 1) {
    // Tiny segment ensures Skia renders a crisp round dot for single-tap marks (e.g. ড়, ঃ, ঁ)
    path.lineTo(points[0].x + 0.1, points[0].y + 0.1);
    return path;
  }

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    const midY = (prev.y + curr.y) / 2;
    path.quadTo(prev.x, prev.y, midX, midY);
  }
  const last = points[points.length - 1];
  path.lineTo(last.x, last.y);
  return path;
}

export default function TraceLetterScreen() {
  const { width, height } = useWindowDimensions();
  const { spriteState, play } = useAnimatedSprite('idle');
  const { t } = useTranslation();
  const { lang, index } = useLocalSearchParams<{ lang?: string; index?: string }>();
  const learningLanguage = useSettingsStore((s) => s.learningLanguage);
  const theme = useSettingsStore((s) => s.theme);
  const currentColors = Colors[theme];

  const isBengaliLearning =
    lang === 'bengali' || (lang !== 'english' && learningLanguage === 'bengali');
  const currentLevels = isBengaliLearning ? traceLetterLevelsBn : traceLetterLevels;

  const parsedStartIndex = index ? Number.parseInt(index, 10) : 0;
  const initialIndex =
    Number.isFinite(parsedStartIndex) &&
    parsedStartIndex >= 0 &&
    parsedStartIndex < currentLevels.length
      ? parsedStartIndex
      : 0;

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [hasAssetsLoaded, setHasAssetsLoaded] = useState(false);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>(TRACE_COLORS[0]);
  const [strokes, setStrokes] = useState<ColoredStroke[]>([]);
  const [activePoints, setActivePoints] = useState<TracePoint[]>([]);

  const isMounted = useRef(true);
  const strokesRef = useRef<ColoredStroke[]>([]);
  const activePointsRef = useRef<TracePoint[]>([]);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Lock screen to landscape while tracing letters and restore portrait on exit
  useFocusEffect(
    useCallback(() => {
      lockLandscapeOrientation();
      return () => {
        schedulePortraitOrientationRestore();
      };
    }, []),
  );

  const isFinished = currentIndex >= currentLevels.length;
  const currentLevel = currentLevels[Math.min(currentIndex, currentLevels.length - 1)];

  // Landscape dimensions: full-height centered drawing slate on right, header + controls on left
  const landscapeHeight = width > height ? height : width;
  const landscapeWidth = width > height ? width : height;
  const maxCanvasFromHeight = Math.max(200, landscapeHeight - 62);
  const maxCanvasFromWidth = Math.floor(landscapeWidth * 0.44);
  const canvasSize = Math.max(200, Math.min(maxCanvasFromHeight, maxCanvasFromWidth, 310));
  // Keep space at top of color rail for both the bold eraser and undo buttons
  const useTwoColorColumns = canvasSize < 294;

  const chalkboardHeight = Math.max(114, Math.min(168, Math.round(landscapeHeight * 0.39)));
  const chalkboardWidth = Math.max(132, Math.min(198, Math.round(chalkboardHeight * 1.16)));
  const chalkboardLetterSize = Math.round(chalkboardHeight * 0.56);
  const bearSize = Math.round(chalkboardHeight * 0.96);

  const currentGuide = useMemo(() => {
    if (isFinished) return null;
    return getOrCreateTraceLetterGuide(currentLevel.letter, canvasSize);
  }, [canvasSize, currentLevel.letter, isFinished]);

  const completedSkiaPaths = useMemo(
    () =>
      strokes.map((stroke) => ({
        path: buildSkiaPath(stroke.points),
        color: stroke.color,
      })),
    [strokes],
  );

  const activeSkiaPath = useMemo(() => buildSkiaPath(activePoints), [activePoints]);

  const clearPendingAdvance = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const clearStrokes = useCallback(() => {
    strokesRef.current = [];
    activePointsRef.current = [];
    setStrokes([]);
    setActivePoints([]);
  }, []);

  const undoLastStroke = useCallback(() => {
    if (isLevelComplete || strokesRef.current.length === 0) return;
    triggerInteraction('click');
    const trimmed = strokesRef.current.slice(0, -1);
    strokesRef.current = trimmed;
    activePointsRef.current = [];
    setStrokes(trimmed);
    setActivePoints([]);
  }, [isLevelComplete]);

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
      clearPendingAdvance();
      stopSpeaking();
    };
  }, [clearPendingAdvance]);

  // Speak initial prompt softly whenever the active letter changes
  useEffect(() => {
    if (!hasAssetsLoaded || isFinished) return;

    play('markingLatterOnBoard', { loop: false }).playAfter('idle', { loop: true });
    speakText(currentLevel.startSpeech, { rate: 0.9 });
  }, [currentIndex, currentLevel.startSpeech, hasAssetsLoaded, isFinished, play]);

  const handleFailure = useCallback(() => {
    if (isLevelComplete) return;
    triggerVibration('error');
    speakText(currentLevel.wrongSpeech, { rate: 0.88 });
    clearStrokes();
  }, [clearStrokes, currentLevel.wrongSpeech, isLevelComplete]);

  // Auto-confirm: celebrate with win haptic/SFX (intentionally NO success TTS)
  const handleConfirmSuccess = useCallback(() => {
    if (isLevelComplete) return;
    setIsLevelComplete(true);
    triggerInteraction('win');
    play('idle', { loop: true });

    clearPendingAdvance();
    advanceTimerRef.current = setTimeout(() => {
      if (!isMounted.current) return;
      stopSpeaking();
      clearStrokes();
      setIsLevelComplete(false);
      setCurrentIndex((prev) => prev + 1);
    }, 480);
  }, [clearPendingAdvance, clearStrokes, isLevelComplete, play]);

  const stepLetter = useCallback(
    (delta: 1 | -1) => {
      clearPendingAdvance();
      stopSpeaking();
      clearStrokes();
      setIsLevelComplete(false);
      setCurrentIndex((prev) => Math.max(0, Math.min(currentLevels.length - 1, prev + delta)));
    },
    [clearPendingAdvance, clearStrokes, currentLevels.length],
  );

  const hasPreviousLetter = currentIndex > 0;
  const hasNextLetter = currentIndex < currentLevels.length - 1;
  const prevDisplayLetter = hasPreviousLetter
    ? currentLevels[currentIndex - 1].letter
    : currentLevel.letter;
  const nextDisplayLetter = hasNextLetter
    ? currentLevels[currentIndex + 1].letter
    : currentLevel.letter;

  const handleManualStep = useCallback(
    (delta: 1 | -1) => {
      if ((delta === -1 && !hasPreviousLetter) || (delta === 1 && !hasNextLetter)) {
        return;
      }
      triggerInteraction('click');
      stepLetter(delta);
    },
    [hasNextLetter, hasPreviousLetter, stepLetter],
  );

  const startStroke = useCallback(
    (rawX: number, rawY: number) => {
      if (isLevelComplete) return;
      const x = Math.max(0, Math.min(canvasSize, rawX));
      const y = Math.max(0, Math.min(canvasSize, rawY));
      const initial = [{ x, y }];
      activePointsRef.current = initial;
      setActivePoints(initial);
    },
    [canvasSize, isLevelComplete],
  );

  const appendStrokePoint = useCallback(
    (rawX: number, rawY: number) => {
      if (isLevelComplete) return;
      const x = Math.max(0, Math.min(canvasSize, rawX));
      const y = Math.max(0, Math.min(canvasSize, rawY));
      const prevPoints = activePointsRef.current;
      const last = prevPoints[prevPoints.length - 1];
      if (last && Math.hypot(x - last.x, y - last.y) < 3.5) {
        return;
      }
      const next = [...prevPoints, { x, y }];
      activePointsRef.current = next;
      setActivePoints(next);
    },
    [canvasSize, isLevelComplete],
  );

  const finishStroke = useCallback(() => {
    if (isLevelComplete) return;

    const finishedPoints = activePointsRef.current;
    if (finishedPoints.length === 0) return;

    const nextStrokes: ColoredStroke[] = [
      ...strokesRef.current,
      { points: finishedPoints, color: selectedColor },
    ];
    strokesRef.current = nextStrokes;
    activePointsRef.current = [];
    setStrokes(nextStrokes);
    setActivePoints([]);

    // Auto-confirm when Skia Dual-Gate check passes; reject only clear off-path scribbles
    if (currentGuide) {
      const result = evaluateLetterTrace(
        nextStrokes.map((s) => s.points),
        currentGuide,
      );
      if (result.passed) {
        handleConfirmSuccess();
      } else if (result.isScribbleOrOffPath) {
        handleFailure();
      }
    }
  }, [currentGuide, handleConfirmSuccess, handleFailure, isLevelComplete, selectedColor]);

  const gesture = Gesture.Pan()
    .minDistance(0)
    .onStart((event) => {
      runOnJS(startStroke)(event.x, event.y);
    })
    .onUpdate((event) => {
      runOnJS(appendStrokePoint)(event.x, event.y);
    })
    .onEnd(() => {
      runOnJS(finishStroke)();
    });

  const handleBackPress = useCallback(() => {
    triggerInteraction('click');
    clearPendingAdvance();
    stopSpeaking();
    router.back();
  }, [clearPendingAdvance]);

  const cardBackground = theme === ThemeMode.LIGHT ? '#FFFFFF' : currentColors.backgroundElement;
  const mutedTextColor = theme === ThemeMode.LIGHT ? '#555' : currentColors.textSecondary;

  return (
    <GestureHandlerRootView style={styles.flexOne}>
      <PageLoader
        assets={[SPRITE_BLUE_TADDY_BEAR_ANIMATION_SPRITE, PENCIL_DRAW_YOUR_ALPHABET]}
        overlayImage={PENCIL_DRAW_YOUR_ALPHABET}
        overlayText={t('preparing_the_canvas')}
        onLoadComplete={() => setTimeout(() => setHasAssetsLoaded(true), 800)}
      >
        <View style={[styles.root, { backgroundColor: currentColors.background }]}>
          <HomeBackgroundWatermark theme={theme} />

          <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
            {isFinished ? (
              <>
                <View style={styles.header}>
                  <Button3D
                    backgroundColor="#00D8FF"
                    shadowColor="#00B5D6"
                    depth={4}
                    borderRadius={20}
                    onPress={handleBackPress}
                    containerStyle={styles.backButtonContainer}
                    innerStyle={styles.backButtonInner}
                  >
                    <Ionicons name="arrow-back" size={22} color="#000" />
                  </Button3D>
                </View>

                <View style={styles.finishedWrapper}>
                  <Animated.View
                    entering={BounceIn.duration(900)}
                    style={[styles.finishedCard, { backgroundColor: cardBackground }]}
                  >
                    <Image
                      source={PENCIL_DRAW_YOUR_ALPHABET}
                      style={styles.finishedImage}
                      contentFit="contain"
                    />
                    <View style={styles.finishedTextColumn}>
                      <Text style={styles.finishedTitle}>{t('you_did_it')}</Text>
                      <Text style={[styles.finishedSubtitle, { color: mutedTextColor }]}>
                        {t('you_finished_tracing_all')}
                      </Text>
                      <Button3D
                        backgroundColor="#00D8FF"
                        shadowColor="#00B5D6"
                        depth={6}
                        borderRadius={28}
                        onPress={() => {
                          triggerInteraction('click');
                          router.back();
                        }}
                        containerStyle={styles.goBackBtnContainer}
                        innerStyle={styles.goBackBtnInner}
                      >
                        <Text style={styles.btnTextDark}>{t('go_back')}</Text>
                      </Button3D>
                    </View>
                  </Animated.View>
                </View>
              </>
            ) : (
              /* Full-Height Horizontal Workspace: Drawing Slate centered vertically on the right */
              <View style={styles.workspaceRow}>
                {/* Left Column: Header + Bear/Chalkboard + Prompt + Controls */}
                <View style={styles.leftColumn}>
                  <View style={styles.header}>
                    <Button3D
                      backgroundColor="#00D8FF"
                      shadowColor="#00B5D6"
                      depth={4}
                      borderRadius={20}
                      onPress={handleBackPress}
                      containerStyle={styles.backButtonContainer}
                      innerStyle={styles.backButtonInner}
                    >
                      <Ionicons name="arrow-back" size={22} color="#000" />
                    </Button3D>

                    <View
                      style={[
                        styles.headerPill,
                        {
                          backgroundColor:
                            theme === ThemeMode.LIGHT
                              ? 'rgba(255, 255, 255, 0.92)'
                              : currentColors.backgroundElement,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.headerTitle,
                          {
                            color:
                              theme === ThemeMode.LIGHT
                                ? StaticColors.BrownText
                                : currentColors.text,
                          },
                        ]}
                      >
                        {t('trace_letters')}
                      </Text>
                      <View style={styles.progressBadge}>
                        <Text style={styles.progressText}>
                          {currentIndex + 1} / {currentLevels.length}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Duo: Bear beside Reference Chalkboard */}
                  <View style={styles.heroDuoRow}>
                    <View
                      style={[styles.bearWrapper, { width: bearSize, height: bearSize }]}
                      pointerEvents="none"
                    >
                      <AnimatedSprite
                        character={blueBearCharacter}
                        displayWidth={bearSize}
                        displayHeight={bearSize}
                        {...spriteState}
                      />
                    </View>

                    <View
                      style={[
                        styles.chalkboardContainer,
                        { width: chalkboardWidth, height: chalkboardHeight },
                      ]}
                    >
                      <View style={styles.chalkboardGrid}>
                        {isPureBengaliMark(currentLevel.letter) ? (
                          <PureBengaliMarkSvg
                            letter={currentLevel.letter}
                            size={Math.round(chalkboardLetterSize * 1.1)}
                            color="#FFFFFF"
                          />
                        ) : (
                          <Text
                            style={[styles.chalkboardLetterBig, { fontSize: chalkboardLetterSize }]}
                          >
                            {currentLevel.letter}
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>

                  {/* Centered Hear Letter Button */}
                  <Button3D
                    backgroundColor="#00E5FF"
                    shadowColor="#0097A7"
                    depth={5}
                    borderRadius={24}
                    onPress={() => {
                      triggerInteraction('click');
                      speakText(currentLevel.hintSpeech, { rate: 0.9 });
                    }}
                    containerStyle={styles.hearBtnContainer}
                    innerStyle={styles.actionBtnInner}
                  >
                    <Ionicons name="volume-high" size={20} color="#000" style={styles.btnIcon} />
                    <Text style={styles.btnTextDark} numberOfLines={1}>
                      {t('hear_letter')}
                    </Text>
                  </Button3D>

                  {/* Bottom Nav Row: Previous & Next Alphabet */}
                  <View style={styles.navRow}>
                    <LetterNavArrowButton
                      direction="prev"
                      letter={prevDisplayLetter}
                      disabled={!hasPreviousLetter}
                      containerStyle={styles.navBtnFlex}
                      onPress={() => handleManualStep(-1)}
                    />
                    <LetterNavArrowButton
                      direction="next"
                      letter={nextDisplayLetter}
                      disabled={!hasNextLetter}
                      containerStyle={styles.navBtnFlex}
                      onPress={() => handleManualStep(1)}
                    />
                  </View>
                </View>

                {/* Right Column: Drawing Slate + Vertical Color Picker Dots */}
                <View style={[styles.slateCard, { backgroundColor: cardBackground }]}>
                  <GestureDetector gesture={gesture}>
                    <View
                      style={[styles.canvasContainer, { width: canvasSize, height: canvasSize }]}
                    >
                      {!currentGuide?.guideImage && (
                        <View
                          style={[StyleSheet.absoluteFill, styles.fallbackGuideWrapper]}
                          pointerEvents="none"
                        >
                          {isPureBengaliMark(currentLevel.letter) ? (
                            <PureBengaliMarkSvg
                              letter={currentLevel.letter}
                              size={Math.round(canvasSize * 0.72)}
                              color="rgba(100, 116, 139, 0.34)"
                            />
                          ) : (
                            <Text
                              style={[
                                styles.fallbackGuideText,
                                { fontSize: Math.round(canvasSize * 0.62) },
                              ]}
                            >
                              {currentLevel.letter}
                            </Text>
                          )}
                        </View>
                      )}

                      <Canvas style={{ width: canvasSize, height: canvasSize }}>
                        {/* Subtle Slate Crosshair Guidelines */}
                        <SkiaLine
                          p1={vec(canvasSize / 2, 12)}
                          p2={vec(canvasSize / 2, canvasSize - 12)}
                          color="rgba(148, 163, 184, 0.25)"
                          strokeWidth={1.5}
                        />
                        <SkiaLine
                          p1={vec(12, canvasSize / 2)}
                          p2={vec(canvasSize - 12, canvasSize / 2)}
                          color="rgba(148, 163, 184, 0.25)"
                          strokeWidth={1.5}
                        />

                        {currentGuide?.guideImage && (
                          <SkiaImage
                            image={currentGuide.guideImage}
                            x={0}
                            y={0}
                            width={canvasSize}
                            height={canvasSize}
                            fit="contain"
                          />
                        )}

                        {completedSkiaPaths.map((item, idx) => (
                          <SkiaPath
                            key={`stroke-${idx}`}
                            path={item.path}
                            color={item.color}
                            style="stroke"
                            strokeWidth={BRUSH_STROKE_WIDTH}
                            strokeCap="round"
                            strokeJoin="round"
                          />
                        ))}

                        {activePoints.length > 0 && (
                          <SkiaPath
                            path={activeSkiaPath}
                            color={selectedColor}
                            style="stroke"
                            strokeWidth={BRUSH_STROKE_WIDTH}
                            strokeCap="round"
                            strokeJoin="round"
                          />
                        )}
                      </Canvas>
                    </View>
                  </GestureDetector>

                  {/* Right Tool Rail: Bold Eraser + Bold Undo above Vertical Color Picker Dots */}
                  <View
                    style={[
                      styles.rightToolRail,
                      {
                        height: canvasSize,
                        width: useTwoColorColumns ? 64 : 42,
                      },
                    ]}
                  >
                    <View style={styles.topToolsStack}>
                      <Button3D
                        backgroundColor="#FF6B8B"
                        shadowColor="#C83E5E"
                        depth={4}
                        borderRadius={14}
                        onPress={() => {
                          triggerInteraction('click');
                          clearStrokes();
                        }}
                        containerStyle={styles.railBtnContainer}
                        innerStyle={[styles.railBtnInner, styles.eraserBtnBorder]}
                      >
                        <Svg width={22} height={22} viewBox="0 0 32 32">
                          <Path
                            d="M15.5 6.5 L25.5 14.5 L16 25.5 L7.5 18.5 Z"
                            fill="#FFFFFF"
                            stroke="#2B1800"
                            strokeWidth={2.8}
                            strokeLinejoin="round"
                          />
                          <Path
                            d="M15.5 6.5 L25.5 14.5 L21 19.8 L11 11.8 Z"
                            fill="#FFD6E0"
                            stroke="#2B1800"
                            strokeWidth={2.8}
                            strokeLinejoin="round"
                          />
                          <Path
                            d="M13 25.5 H26.5"
                            stroke="#2B1800"
                            strokeWidth={3}
                            strokeLinecap="round"
                          />
                        </Svg>
                      </Button3D>

                      <Button3D
                        backgroundColor={strokes.length > 0 ? '#FFB300' : '#DCE1EA'}
                        shadowColor={strokes.length > 0 ? '#C78A00' : '#A8B0BE'}
                        depth={4}
                        borderRadius={14}
                        disabled={strokes.length === 0}
                        onPress={undoLastStroke}
                        containerStyle={styles.railBtnContainer}
                        innerStyle={[
                          styles.railBtnInner,
                          styles.undoBtnBorder,
                          strokes.length === 0 && styles.undoBtnDisabled,
                        ]}
                      >
                        <Svg width={22} height={22} viewBox="0 0 32 32">
                          <Path
                            d="M13 8.5 L6.5 14.5 L13 20.5"
                            fill="none"
                            stroke={strokes.length > 0 ? '#2B1800' : '#7B828E'}
                            strokeWidth={3.4}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <Path
                            d="M7.5 14.5 H19.5 C23.2 14.5 25.5 17 25.5 20 C25.5 23 23 25 19.5 25 H15"
                            fill="none"
                            stroke={strokes.length > 0 ? '#2B1800' : '#7B828E'}
                            strokeWidth={3.4}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </Svg>
                      </Button3D>
                    </View>

                    <View style={styles.toolRailDivider} />

                    <View style={styles.colorPaletteRail}>
                      {TRACE_COLORS.map((color) => {
                        const isSelected = selectedColor === color;
                        return (
                          <TouchableOpacity
                            key={color}
                            activeOpacity={0.85}
                            onPress={() => {
                              triggerInteraction('click');
                              setSelectedColor(color);
                            }}
                            style={[
                              styles.colorDotOuter,
                              isSelected && styles.colorDotSelectedRing,
                            ]}
                          >
                            <View style={[styles.colorDot, { backgroundColor: color }]} />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </View>
              </View>
            )}
          </SafeAreaView>
        </View>
      </PageLoader>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButtonContainer: {
    width: 40,
    height: 42,
    marginRight: 10,
  },
  backButtonInner: {
    width: 40,
    height: 38,
  },
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontFamily: AppFonts.Mogra,
    fontSize: 17,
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
  workspaceRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  leftColumn: {
    flex: 1,
    height: '100%',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 2,
  },
  heroDuoRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bearWrapper: {
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  chalkboardContainer: {
    backgroundColor: '#3E2723',
    borderRadius: 24,
    padding: 7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  chalkboardGrid: {
    backgroundColor: '#1E3B32',
    borderRadius: 16,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  chalkboardLetterBig: {
    fontWeight: 'bold',
    color: '#FFF',
    textShadowColor: 'rgba(255,255,255,0.38)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 8,
  },
  hearBtnContainer: {
    width: '74%',
    maxWidth: 240,
    alignSelf: 'center',
    height: 48,
  },
  actionBtnInner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  btnIcon: {
    marginRight: 6,
  },
  btnTextDark: {
    fontFamily: AppFonts.Mogra,
    fontSize: 15,
    color: '#000',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  navBtnFlex: {
    flex: 1,
    width: undefined,
    height: 52,
  },
  slateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 26,
    padding: 10,
    gap: 10,
    borderWidth: 3,
    borderColor: '#DCE6F2',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 6,
  },
  canvasContainer: {
    backgroundColor: '#F7FAFC',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    position: 'relative',
  },
  fallbackGuideWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackGuideText: {
    fontWeight: 'bold',
    color: 'rgba(100, 116, 139, 0.28)',
  },
  rightToolRail: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  topToolsStack: {
    alignItems: 'center',
    gap: 6,
  },
  railBtnContainer: {
    width: 40,
    height: 40,
  },
  railBtnInner: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  eraserBtnBorder: {
    borderColor: '#FFF0F3',
  },
  undoBtnBorder: {
    borderColor: '#FFF8DF',
  },
  toolRailDivider: {
    width: 26,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(62, 39, 35, 0.14)',
    marginVertical: 6,
  },
  undoBtnDisabled: {
    opacity: 0.72,
  },
  colorPaletteRail: {
    flex: 1,
    width: '100%',
    flexDirection: 'column',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    alignContent: 'center',
    gap: 7,
  },
  colorDotOuter: {
    width: 26,
    height: 26,
    borderRadius: 13,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorDotSelectedRing: {
    borderWidth: 2.5,
    borderColor: '#3E2723',
    backgroundColor: '#FFFFFF',
    transform: [{ scale: 1.12 }],
  },
  colorDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.12)',
  },
  finishedWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  finishedCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontFamily: AppFonts.LilitaOne,
    fontSize: 34,
    color: '#B58600',
    marginBottom: 6,
  },
  finishedSubtitle: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 18,
  },
  goBackBtnContainer: {
    width: 170,
    height: 56,
  },
  goBackBtnInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
