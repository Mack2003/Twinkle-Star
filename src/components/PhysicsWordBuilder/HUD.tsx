import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { COLORS } from './game-constants';

interface HUDProps {
  score: number;
  lives: number;
  timeLeft: number;
  maxTime: number;
  onPause: () => void;
}

export default function HUD({ score, lives, timeLeft, maxTime, onPause }: HUDProps) {
  const timerWidth = useSharedValue(100);

  useEffect(() => {
    timerWidth.value = withTiming((timeLeft / maxTime) * 100, { duration: 1000 });
  }, [timeLeft, maxTime]);

  const animatedTimerStyle = useAnimatedStyle(() => {
    return {
      width: `${timerWidth.value}%`,
      backgroundColor: timerWidth.value > 25 ? '#4CAF50' : '#F44336', // Green to Red
    };
  });

  return (
    <View style={styles.container}>
      {/* Top Row: Score, Pause, Lives */}
      <View style={styles.topRow}>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreText}>⭐ {score}</Text>
        </View>

        <TouchableOpacity style={styles.pauseButton} onPress={onPause}>
          <Ionicons name="pause" size={24} color="#FFF" />
        </TouchableOpacity>

        <View style={styles.livesContainer}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Ionicons
              key={i}
              name={i < lives ? 'heart' : 'heart-outline'}
              size={24}
              color="#F44336"
              style={styles.heart}
            />
          ))}
        </View>
      </View>

      {/* Timer Bar */}
      <View style={styles.timerTrack}>
        <Animated.View style={[styles.timerFill, animatedTimerStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 50, // Safe area top
    paddingBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // Semi-transparent overlay
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    zIndex: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  scoreContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
  },
  scoreText: {
    fontSize: 20,
    fontFamily: 'LilitaOne',
    color: COLORS.TEXT,
  },
  pauseButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  livesContainer: {
    flexDirection: 'row',
  },
  heart: {
    marginLeft: 5,
  },
  timerTrack: {
    width: '100%',
    height: 10,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  timerFill: {
    height: '100%',
    borderRadius: 5,
  },
});
