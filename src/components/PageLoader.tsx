import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';

import { Asset } from 'expo-asset';
import { Image, ImageSource } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeOut,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';

export type LoadableAsset = number | string | Promise<any> | Asset;

interface PageLoaderProps {
  assets: LoadableAsset[];
  overlayImage?: ImageSource;
  overlayText?: string;
  minDisplayTime?: number;
  children: React.ReactNode;
  onLoadComplete?: () => void;
}

export default function PageLoader({
  assets = [],
  overlayImage,
  overlayText = 'Loading...',
  minDisplayTime = 1200,
  children,
  onLoadComplete,
}: PageLoaderProps) {
  const [isReady, setIsReady] = useState(false);

  // Progress goes from 0 to 1
  const progress = useSharedValue(0);
  // Optional bouncing animation for the image
  const bounce = useSharedValue(1);

  useEffect(() => {
    // Start bouncing
    bounce.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 400, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration: 400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1, // Infinite
      true,
    );

    let isCancelled = false;
    const loadStart = Date.now();

    const loadAssets = async () => {
      if (!assets || assets.length === 0) {
        progress.value = withTiming(1, { duration: 500 });
        finishLoading();
        return;
      }

      for (let i = 0; i < assets.length; i++) {
        if (isCancelled) return;

        try {
          const item = assets[i];

          if (item instanceof Promise) {
            // Handle API calls or custom promises
            await item;
          } else {
            // Handle Local/Remote Assets via Expo
            await Asset.loadAsync(item as any);
          }
        } catch (e) {
          console.warn(`[PageLoader] Failed to load asset at index ${i}`, e);
        }

        // Smoothly update progress
        const targetProgress = (i + 1) / assets.length;
        progress.value = withTiming(targetProgress, { duration: 300 });
      }

      finishLoading();
    };

    const finishLoading = () => {
      if (isCancelled) return;
      const elapsed = Date.now() - loadStart;
      const remainingTime = Math.max(0, minDisplayTime - elapsed);

      // Give the progress bar time to reach 100% visually
      const visualDelay = Math.max(remainingTime, 300);

      setTimeout(() => {
        if (!isCancelled) {
          setIsReady(true);
          onLoadComplete?.();
        }
      }, visualDelay);
    };

    loadAssets();

    return () => {
      isCancelled = true;
    };
  }, []);

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: `${progress.value * 100}%`,
    };
  });

  const imageStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: bounce.value }],
    };
  });

  return (
    <View style={styles.container}>
      {/* Page Content underneath */}
      {children}

      {/* Overlay */}
      {!isReady && (
        <Animated.View exiting={FadeOut.duration(600)} style={styles.overlay}>
          <View style={styles.contentBox}>
            {overlayImage && (
              <Animated.View style={imageStyle}>
                <Image source={overlayImage} style={styles.image} contentFit="contain" />
              </Animated.View>
            )}

            <Text style={styles.text}>{overlayText}</Text>

            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, progressBarStyle]}>
                {/* 3D highlight effect on the progress bar */}
                <View style={styles.progressHighlight} />
              </Animated.View>
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF', // Clean white background for the overlay
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  contentBox: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  image: {
    width: 220,
    height: 220,
    marginBottom: 20,
  },
  text: {
    fontFamily: 'LilitaOne',
    fontSize: 28,
    color: '#00B5D6',
    marginBottom: 30,
    textAlign: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 32,
    backgroundColor: '#F0F0F0',
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00D8FF', // Vibrant cyan
    borderRadius: 12,
  },
  progressHighlight: {
    position: 'absolute',
    top: 2,
    left: 8,
    right: 8,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.4)', // Glossy top highlight for 3D look
    borderRadius: 4,
  },
});
