import ScoreCounter from '@/components/common/scoreCounter';
import FallingCircles from '@/components/FallingCircles';
import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import { Canvas, Image, useCanvasRef, useImage } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useLayoutEffect, useState } from 'react';
import 'react-native-gesture-handler';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { runOnJS } from 'react-native-worklets';

export default function IndexScreen() {
  const ref = useCanvasRef();
  const [rect, setRect] = useState({ x: 0, y: 0, width: 100, height: 100 });
  useLayoutEffect(() => {
    ref.current?.measure((_x, _y, width, height) => {
      setRect({ x: 0, y: 0, width, height });
    });
  }, []);

  const image = useImage(require('../../assets/images/backgroundimage_forest_dark.jpg'));

  const x = useSharedValue(150);
  const y = useSharedValue(150);

  const dragging = useSharedValue(false);

  const gesture = Gesture.Pan()
    .onStart((e) => {
      const dx = e.x - x.value;
      const dy = e.y - y.value;

      // Check if finger is inside the circle
      if (Math.sqrt(dx * dx + dy * dy) <= 40) {
        dragging.value = true;
      }
    })
    .onChange((e) => {
      if (!dragging.value) return;

      x.value += e.changeX;
      y.value += e.changeY;
    })
    .onEnd(async () => {
      dragging.value = false;
      runOnJS(function () {
        Haptics.selectionAsync();
      })();
    });
  const longpress = Gesture.LongPress().onStart(() => {
    runOnJS(function () {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    })();
  });

  const tapCoordinates = useSharedValue<{ x: number; y: number; timestamp: number } | null>(null);

  const gestureTap = Gesture.Tap().onStart((e) => {
    tapCoordinates.value = { x: e.x, y: e.y, timestamp: Date.now() };
  });

  const gesturesMixed = Gesture.Simultaneous(gesture, longpress, gestureTap);

  return (
    <AvoidingViewScreenWrapper edges={[]}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <GestureDetector gesture={gesturesMixed}>
          <Canvas ref={ref} style={{ flex: 1 }}>
            <Image image={image} fit="cover" x={0} y={0} width={rect.width} height={rect.height} />
            <ScoreCounter ref={ref} />
            <FallingCircles tapCoordinates={tapCoordinates} />
          </Canvas>
        </GestureDetector>
      </GestureHandlerRootView>
    </AvoidingViewScreenWrapper>
  );
}
