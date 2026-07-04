import React, { useRef } from 'react';
import { Animated, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

interface Button3DProps {
  onPress: () => void;
  backgroundColor: string;
  shadowColor: string;
  depth?: number;
  borderRadius?: number;
  children: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
}

export default function Button3D({
  onPress,
  backgroundColor,
  shadowColor,
  depth = 6,
  borderRadius = 30,
  children,
  containerStyle,
  innerStyle,
}: Button3DProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.timing(animatedValue, {
      toValue: depth,
      duration: 50,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(animatedValue, {
      toValue: 0,
      duration: 50,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[
        {
          paddingBottom: depth,
        },
        containerStyle,
      ]}
    >
      {/* Shadow Layer - pinned to the bottom */}
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: shadowColor,
            borderRadius: borderRadius,
            top: depth, // This pushes the shadow down so it never peeks out of the top when the button is pressed
          },
        ]}
      />
      {/* Inner Layer - moves down to cover the shadow */}
      <Animated.View
        style={[
          styles.inner,
          {
            backgroundColor: backgroundColor,
            borderRadius: borderRadius,
            transform: [{ translateY: animatedValue }],
          },
          innerStyle,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%', // take up full height of container minus paddingBottom
  },
});
