import { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';

import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { ABC_LETTER_IMAGE, BENGALI_LETTER_IMAGE } from '@/constants/images';
import { LearningLanguage } from '@/store/settingsStore';
import { triggerInteraction } from '@/utils/vibrationControl';

interface LearningLanguageToggleProps {
  value: LearningLanguage;
  onChange: (language: LearningLanguage) => void;
}

const TRACK_PADDING = 6;

/**
 * Sliding pill toggle for selecting the active learning language (English or Bengali).
 * Uses a solid white track so transparent letter artwork renders cleanly.
 */
export default function LearningLanguageToggle({ value, onChange }: LearningLanguageToggleProps) {
  const [pillWidth, setPillWidth] = useState(0);
  const pillWidthShared = useSharedValue(0);
  const progress = useSharedValue(value === 'bengali' ? 1 : 0);

  useEffect(() => {
    progress.value = withSpring(value === 'bengali' ? 1 : 0, {
      damping: 18,
      stiffness: 210,
      mass: 0.8,
    });
  }, [value, progress]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    const computedPillWidth = Math.max(0, (width - TRACK_PADDING * 2) / 2);
    setPillWidth(computedPillWidth);
    pillWidthShared.value = computedPillWidth;
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * pillWidthShared.value }],
  }));

  const handleSelect = (language: LearningLanguage) => {
    if (language === value) return;
    triggerInteraction(() => onChange(language), 'click')();
  };

  return (
    <View
      style={styles.track}
      onLayout={handleLayout}
      accessibilityRole="tablist"
      accessibilityLabel="Learning language selector"
    >
      {pillWidth > 0 && (
        <Animated.View style={[styles.activeIndicator, { width: pillWidth }, indicatorStyle]} />
      )}

      <Pressable
        style={styles.tab}
        onPress={() => handleSelect('english')}
        accessibilityRole="tab"
        accessibilityLabel="Learn English"
        accessibilityState={{ selected: value === 'english' }}
      >
        <Image source={ABC_LETTER_IMAGE} style={styles.tabImage} contentFit="contain" />
      </Pressable>

      <Pressable
        style={styles.tab}
        onPress={() => handleSelect('bengali')}
        accessibilityRole="tab"
        accessibilityLabel="Learn Bengali"
        accessibilityState={{ selected: value === 'bengali' }}
      >
        <Image source={BENGALI_LETTER_IMAGE} style={styles.tabImage} contentFit="contain" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    height: 74,
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: TRACK_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 2,
    borderColor: '#E5E9F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 4,
    marginBottom: 14,
  },
  activeIndicator: {
    position: 'absolute',
    top: TRACK_PADDING,
    bottom: TRACK_PADDING,
    left: TRACK_PADDING,
    borderRadius: 20,
    backgroundColor: '#E6F4FE',
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#0099FF',
    shadowColor: '#0099FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 2,
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    zIndex: 1,
  },
  tabImage: {
    width: '100%',
    height: '100%',
  },
});
