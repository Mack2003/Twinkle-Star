import { Canvas, Image, useCanvasRef, useImage } from "@shopify/react-native-skia";
import { useLayoutEffect, useState } from "react";


export default function IndexScreen() {
  const ref = useCanvasRef();
  const [rect, setRect] = useState({ x: 0, y: 0, width: 100, height: 100 });
  useLayoutEffect(() => {
    ref.current?.measure((_x, _y, width, height) => {
      console.log({ width, height });
      setRect({ x: 0, y: 0, width, height });
    });
  }, []);

  const image = useImage(require("../../assets/images/backgroundimage_forest_dark.jpg"));

  return (
    <Canvas ref={ref} style={{ flex: 1 }}>
      <Image image={image} fit="cover" x={0} y={0} width={rect.width} height={rect.height} />
    </Canvas>
  );
}
