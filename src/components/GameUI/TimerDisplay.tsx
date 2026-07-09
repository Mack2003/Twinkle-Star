import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface TimerDisplayProps {
  timeLeftMs: number;
  isPausedSV: SharedValue<boolean>;
}

export default function TimerDisplay({ timeLeftMs, isPausedSV }: TimerDisplayProps) {
  const scale = useSharedValue(1);

  // Pulse animation when time <= 10s
  useEffect(() => {
    if (timeLeftMs <= 10000 && timeLeftMs > 0 && !isPausedSV.value) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 250, easing: Easing.ease }),
          withTiming(1, { duration: 250, easing: Easing.ease }),
        ),
        -1,
        true,
      );
    } else {
      cancelAnimation(scale);
      scale.value = withTiming(1);
    }
  }, [timeLeftMs, isPausedSV.value]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const minutes = Math.floor(timeLeftMs / 60000);
  const seconds = Math.floor((timeLeftMs % 60000) / 1000);
  const isLowTime = timeLeftMs <= 10000;

  return (
    <Animated.View style={[styles.timerContainer, animatedStyle]}>
      <Text style={[styles.timerText, { color: isLowTime ? '#FF5252' : '#FFF' }]}>
        {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  timerContainer: {
    marginTop: 10,
    paddingHorizontal: 15,
    paddingVertical: 5,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  timerText: {
    fontFamily: 'LilitaOne',
    fontSize: 22,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
