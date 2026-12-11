import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';

interface SimpleSliderProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  trackColor?: string;
  fillColor?: string;
  thumbColor?: string;
}

/**
 * Lightweight zero-dependency horizontal slider (`0..1`) for Settings intensity controls.
 */
export default function SimpleSlider({
  value,
  onChange,
  disabled = false,
  trackColor = 'rgba(128, 128, 128, 0.3)',
  fillColor = '#FFD700',
  thumbColor = '#FFFFFF',
}: SimpleSliderProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const trackWidthRef = useRef(0);
  const grantXRef = useRef(0);
  const disabledRef = useRef(disabled);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const emitFromX = (x: number) => {
    const width = trackWidthRef.current;
    if (width <= 0) return;
    const next = Math.max(0, Math.min(1, x / width));
    onChangeRef.current(Math.round(next * 100) / 100);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabledRef.current,
        onMoveShouldSetPanResponder: () => !disabledRef.current,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          grantXRef.current = evt.nativeEvent.locationX;
          emitFromX(grantXRef.current);
        },
        onPanResponderMove: (_evt, gestureState) => {
          emitFromX(grantXRef.current + gestureState.dx);
        },
      }),
    [],
  );

  const clampedValue = Math.max(0, Math.min(1, value));
  const thumbSize = 22;
  const fillPercent = `${Math.round(clampedValue * 100)}%` as const;
  const thumbLeft = Math.max(
    0,
    Math.min(trackWidth - thumbSize, clampedValue * trackWidth - thumbSize / 2),
  );

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedValue * 100) }}
      style={[styles.touchArea, disabled && styles.disabled]}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        trackWidthRef.current = w;
        setTrackWidth(w);
      }}
      {...panResponder.panHandlers}
    >
      <View pointerEvents="none" style={[styles.track, { backgroundColor: trackColor }]}>
        <View style={[styles.fill, { width: fillPercent, backgroundColor: fillColor }]} />
      </View>
      {trackWidth > 0 && (
        <View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              width: thumbSize,
              height: thumbSize,
              borderRadius: thumbSize / 2,
              backgroundColor: thumbColor,
              borderColor: fillColor,
              left: thumbLeft,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    width: '100%',
    height: 36,
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.45,
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  thumb: {
    position: 'absolute',
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
});
