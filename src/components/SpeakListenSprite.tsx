import { StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';

import AnimatedSprite, { CharacterConfig } from '@/components/AnimatedSprite';
import Button3D from '@/components/Button3D';
import { SpeakListenAnimationName, speakListenCharacter } from '@/data/characters/speakListen';
import { useSharedSkiaImage } from '@/utils/skiaImageCache';

export type SpeakListenMode = SpeakListenAnimationName | (string & {});

export interface SpeakListenSpriteProps {
  /** Animation key to play ('speak' | 'listen' or custom animation added on `character`) */
  mode?: SpeakListenMode;
  /** Custom or extended CharacterConfig (defaults to `speakListenCharacter`) */
  character?: CharacterConfig;
  /** Uniform square display size shorthand (overridden by `displayWidth` / `displayHeight`) */
  size?: number;
  displayWidth?: number;
  displayHeight?: number;
  playing?: boolean;
  loop?: boolean;
  fps?: number;
  asSkiaNode?: boolean;
  x?: number;
  y?: number;
  style?: StyleProp<ViewStyle>;
  onAnimationEnd?: () => void;
  onReady?: () => void;
}

/**
 * Universal, modular Skia sprite renderer for Speak / Listen (and future) animations.
 * Shares a single decoded SkImage instance in memory across concurrent buttons/screens.
 */
export function SpeakListenSprite({
  mode = 'speak',
  character = speakListenCharacter,
  size = 56,
  displayWidth,
  displayHeight,
  playing = true,
  loop,
  fps,
  asSkiaNode = false,
  x,
  y,
  style,
  onAnimationEnd,
  onReady,
}: SpeakListenSpriteProps) {
  const animConfig = character.animations[mode];
  const sharedImage = useSharedSkiaImage(animConfig?.source);

  const spriteNode = (
    <AnimatedSprite
      character={character}
      animation={mode}
      displayWidth={displayWidth ?? size}
      displayHeight={displayHeight ?? size}
      playing={playing}
      loopOverride={loop}
      fpsOverride={fps}
      asSkiaNode={asSkiaNode}
      x={x}
      y={y}
      imageOverride={sharedImage}
      onAnimationEnd={onAnimationEnd}
      onReady={onReady}
    />
  );

  if (asSkiaNode) {
    return spriteNode;
  }

  // `pointerEvents="none"` prevents Skia Canvas from intercepting presses inside parent buttons.
  return (
    <View pointerEvents="none" style={[styles.spriteWrapper, style]}>
      {spriteNode}
    </View>
  );
}

export interface SpeakListenButtonTheme {
  backgroundColor: string;
  shadowColor: string;
  activeBackgroundColor: string;
  activeShadowColor: string;
  textColor: string;
  activeTextColor: string;
  accessibilityLabel: string;
}

export const SPEAK_LISTEN_BUTTON_THEMES: Record<string, SpeakListenButtonTheme> = {
  speak: {
    backgroundColor: '#0C7785',
    shadowColor: '#084E57',
    activeBackgroundColor: '#FF3B30',
    activeShadowColor: '#C62828',
    textColor: '#FFFFFF',
    activeTextColor: '#FFFFFF',
    accessibilityLabel: 'Speak now',
  },
  listen: {
    backgroundColor: '#00E5FF',
    shadowColor: '#0097A7',
    activeBackgroundColor: '#00B8D4',
    activeShadowColor: '#00838F',
    textColor: '#000000',
    activeTextColor: '#000000',
    accessibilityLabel: 'Listen to word',
  },
};

const FALLBACK_BUTTON_THEME: SpeakListenButtonTheme = {
  backgroundColor: '#FFD13B',
  shadowColor: '#C79B00',
  activeBackgroundColor: '#FF9800',
  activeShadowColor: '#C66900',
  textColor: '#000000',
  activeTextColor: '#000000',
  accessibilityLabel: 'Voice action',
};

export interface SpeakListenButtonProps {
  mode: SpeakListenMode;
  onPress: () => void;
  /** Optional button text rendered beside the animated sprite */
  label?: string;
  active?: boolean;
  disabled?: boolean;
  playing?: boolean;
  fps?: number;
  spriteSize?: number;
  character?: CharacterConfig;
  backgroundColor?: string;
  shadowColor?: string;
  textColor?: string;
  depth?: number;
  borderRadius?: number;
  accessibilityLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

/**
 * Reusable 3D animated button powered by `SpeakListenSprite`.
 */
export function SpeakListenButton({
  mode,
  onPress,
  label,
  active = false,
  disabled = false,
  playing = true,
  fps,
  spriteSize = 44,
  character = speakListenCharacter,
  backgroundColor,
  shadowColor,
  textColor,
  depth = 6,
  borderRadius = 28,
  accessibilityLabel,
  containerStyle,
  innerStyle,
  labelStyle,
}: SpeakListenButtonProps) {
  const theme = SPEAK_LISTEN_BUTTON_THEMES[mode] ?? FALLBACK_BUTTON_THEME;
  const resolvedBg =
    backgroundColor ?? (active ? theme.activeBackgroundColor : theme.backgroundColor);
  const resolvedShadow = shadowColor ?? (active ? theme.activeShadowColor : theme.shadowColor);
  const resolvedTextColor = textColor ?? (active ? theme.activeTextColor : theme.textColor);

  return (
    <Button3D
      backgroundColor={resolvedBg}
      shadowColor={resolvedShadow}
      depth={depth}
      borderRadius={borderRadius}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel ?? label ?? theme.accessibilityLabel}
      onPress={onPress}
      containerStyle={containerStyle}
      innerStyle={[styles.buttonInner, active && styles.buttonInnerActive, innerStyle]}
    >
      <SpeakListenSprite
        mode={mode}
        character={character}
        size={spriteSize}
        playing={playing && !disabled}
        fps={fps ?? (active ? 16 : undefined)}
      />
      {label ? (
        <Text
          style={[styles.buttonLabel, { color: resolvedTextColor }, labelStyle]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.82}
        >
          {label}
        </Text>
      ) : null}
    </Button3D>
  );
}

const styles = StyleSheet.create({
  spriteWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    gap: 8,
  },
  buttonInnerActive: {
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    flexShrink: 1,
  },
});
