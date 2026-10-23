import { useCallback, useEffect, useState } from 'react';
import { Dimensions } from 'react-native';

import { Circle, Group, Text, useFont } from '@shopify/react-native-skia';
import {
  Easing,
  runOnJS,
  SharedValue,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { speakText } from '@/utils/speech';

const { width, height } = Dimensions.get('window');
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

type CircleData = {
  id: string;
  x: number;
  letter: string;
  size: number;
  duration: number;
};

const SkiaFallingCircle = ({
  data,
  onRemove,
  tapCoordinates,
  font,
}: {
  data: CircleData;
  onRemove: (id: string) => void;
  tapCoordinates: SharedValue<{ x: number; y: number; timestamp: number } | null>;
  font: any;
}) => {
  const translateY = useSharedValue(-data.size);

  useEffect(() => {
    translateY.value = withTiming(
      height + data.size,
      {
        duration: data.duration,
        easing: Easing.linear,
      },
      (finished) => {
        if (finished) {
          runOnJS(onRemove)(data.id);
        }
      },
    );
  }, []);

  useAnimatedReaction(
    () => tapCoordinates.value,
    (tap) => {
      if (!tap) return;
      const dx = tap.x - data.x;
      const dy = tap.y - translateY.value;
      const r = data.size / 2;

      // Check if tap is inside this circle
      if (dx * dx + dy * dy <= r * r) {
        runOnJS(speakText)(data.letter);
        runOnJS(onRemove)(data.id);
      }
    },
  );

  // Center the text horizontally
  const textWidth = font ? font.getTextWidth(data.letter) : 0;
  const textX = data.x - textWidth / 2;

  const transform = useDerivedValue(() => {
    return [{ translateY: translateY.value }];
  });

  return (
    <Group transform={transform}>
      <Circle cx={data.x} cy={0} r={data.size / 2} color="red" />
      {font && <Text x={textX} y={10} text={data.letter} font={font} color="white" />}
    </Group>
  );
};

export default function FallingCircles({
  tapCoordinates,
}: {
  tapCoordinates: SharedValue<{ x: number; y: number; timestamp: number } | null>;
}) {
  const [circles, setCircles] = useState<CircleData[]>([]);

  // Load the font for Skia Text
  const font = useFont(require('../assets/fonts/LilitaOne-Regular.ttf'), 32);

  const addCircle = useCallback(() => {
    const size = 60;
    const newCircle: CircleData = {
      id: Math.random().toString(36).substring(7),
      x: size / 2 + Math.random() * (width - size),
      letter: LETTERS[Math.floor(Math.random() * LETTERS.length)],
      size,
      duration: 3000 + Math.random() * 4000,
    };
    setCircles((prev) => [...prev, newCircle]);
  }, []);

  const removeCircle = useCallback((id: string) => {
    setCircles((prev) => prev.filter((c) => c.id !== id));
  }, []);

  useEffect(() => {
    // Add a new circle every second
    const interval = setInterval(addCircle, 1000);
    return () => clearInterval(interval);
  }, [addCircle]);

  return (
    <>
      {circles.map((circle) => (
        <SkiaFallingCircle
          key={circle.id}
          data={circle}
          onRemove={removeCircle}
          tapCoordinates={tapCoordinates}
          font={font}
        />
      ))}
    </>
  );
}
