import { useEffect } from 'react';
import { StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import Button3D from '@/components/Button3D';
import PureBengaliMarkSvg, { isPureBengaliMark } from '@/components/PureBengaliMarkSvg';
import { AppFonts } from '@/constants/theme';

export interface LetterNavArrowButtonProps {
  direction: 'prev' | 'next';
  letter: string;
  disabled?: boolean;
  /** Whether the arrow gently pulses up and down while enabled (default true) */
  animateArrow?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  onPress: () => void;
}

/**
 * Tactile letter navigation button showing the target (or frozen current) alphabet letter
 * paired with a thick rounded Mogra-inspired SVG arrow.
 */
export default function LetterNavArrowButton({
  direction,
  letter,
  disabled = false,
  animateArrow = true,
  containerStyle,
  onPress,
}: LetterNavArrowButtonProps) {
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (disabled || !animateArrow) {
      cancelAnimation(pulseScale);
      pulseScale.value = 1;
      return;
    }

    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 700, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.92, { duration: 700, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );

    return () => {
      cancelAnimation(pulseScale);
    };
  }, [animateArrow, disabled, pulseScale]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const inkColor = disabled ? '#7B828E' : '#2B1800';
  const arrow = (
    <Animated.View style={pulseStyle}>
      <Svg width={24} height={24} viewBox="0 0 36 36">
        <G transform={direction === 'prev' ? 'translate(36, 0) scale(-1, 1)' : undefined}>
          <Path
            d="M6 14.5 H17 V8.5 L29 18 L17 27.5 V21.5 H6 Z"
            fill={inkColor}
            stroke={inkColor}
            strokeWidth={4.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </G>
      </Svg>
    </Animated.View>
  );
  const label = isPureBengaliMark(letter) ? (
    <PureBengaliMarkSvg letter={letter} size={22} color={inkColor} />
  ) : (
    <Text style={[styles.letter, { color: inkColor }]} numberOfLines={1}>
      {letter}
    </Text>
  );

  return (
    <Button3D
      backgroundColor={disabled ? '#DCE1EA' : '#FFD700'}
      shadowColor={disabled ? '#A8B0BE' : '#B39700'}
      depth={6}
      borderRadius={26}
      disabled={disabled}
      onPress={onPress}
      containerStyle={[styles.container, containerStyle]}
      innerStyle={[styles.inner, disabled && styles.frozen]}
    >
      {direction === 'prev' ? (
        <>
          {arrow}
          {label}
        </>
      ) : (
        <>
          {label}
          {arrow}
        </>
      )}
    </Button3D>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 92,
    height: 58,
  },
  inner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  frozen: {
    opacity: 0.78,
  },
  letter: {
    fontFamily: AppFonts.Mogra,
    fontSize: 22,
    lineHeight: 28,
  },
});
