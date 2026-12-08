import { useLayoutEffect, useMemo, useState } from 'react';

import {
  Group,
  Image,
  Rect,
  RoundedRect,
  Text,
  useFont,
  useImage,
} from '@shopify/react-native-skia';
import * as Speech from 'expo-speech';

export default function ScoreCounter({ ref }: { ref: any | null }) {
  const canvasRef = useMemo(() => ref, [ref]);
  const [rect, setRect] = useState({ x: 0, y: 0, width: 100, height: 100 });
  useLayoutEffect(() => {
    canvasRef?.current?.measure((_x: number, _y: number, width: number, height: number) => {
      setRect({ x: 0, y: 0, width, height });
    });
  }, []);
  const font = useFont(require('../../assets/fonts/LilitaOne-Regular.ttf'), 15);
  const image = useImage(require('../../assets/images/Star_cartoon.webp'));

  const speakText = () => {
    Speech.speak('Hello, this is Expo generating speech from text!', {
      language: 'en-US',
      pitch: 1.0, // Lower or higher pitch
      rate: 1.0, // Speed of the speech
    });
  };

  return (
    <Group transform={[{ translateX: rect.width - 90 }, { translateY: 10 }]}>
      <Rect x={0} y={0} width={81} height={41} color="transparent" />
      <RoundedRect
        x={0}
        y={0}
        style="fill"
        strokeWidth={2}
        width={80}
        height={40}
        r={10}
        color="white"
      />
      <RoundedRect
        x={0}
        y={0}
        style="stroke"
        strokeWidth={2}
        width={80}
        height={40}
        r={10}
        color="#3aacd2"
      />

      <Image x={-35} y={0} width={80} height={40} image={image} />

      <Text x={35} y={25} text="200" font={font} />
    </Group>
  );
}
