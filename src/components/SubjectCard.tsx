import { useRef } from 'react';
import { Animated, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';

import { Image } from 'expo-image';

import { adjustColor } from '@/utils/color';
import { triggerInteraction } from '@/utils/vibrationControl';

interface SubjectCardProps {
  title: string;
  subtitle: string;
  color: string;
  imageSource: ImageSourcePropType;
  onPress: () => void;
}

export default function SubjectCard({
  title,
  subtitle,
  color,
  imageSource,
  onPress,
}: SubjectCardProps) {
  const darkerColor = adjustColor(color, 0.2);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const depth = 8;

  const handlePress = () => {
    // 1. Play sound/vibrate immediately without navigating
    triggerInteraction(() => {}, 'click')();

    // 2. Animate down
    Animated.timing(animatedValue, {
      toValue: depth,
      duration: 100,
      useNativeDriver: true,
    }).start(() => {
      // 3. Animate back up
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }).start(() => {
        // 4. Finally, navigate
        onPress();
      });
    });
  };

  return (
    <Pressable onPress={handlePress} style={[styles.container, { paddingBottom: depth }]}>
      {/* Shadow layer to simulate the bottom border */}
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: darkerColor,
            borderColor: darkerColor,
            borderWidth: 2,
            borderRadius: 24,
            top: depth,
          },
        ]}
      />
      {/* Top interactable layer */}
      <Animated.View
        style={[
          styles.innerCard,
          {
            borderColor: color,
            transform: [{ translateY: animatedValue }],
          },
        ]}
      >
        <View style={styles.imageContainer}>
          <Image source={imageSource} style={styles.image} contentFit="cover" />
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: color }]}>{title}</Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    width: '100%',
  },
  innerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 15,
    borderWidth: 2,
  },
  imageContainer: {
    width: 120,
    height: 120,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 15,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
  },
});
