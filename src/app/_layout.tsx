import { useEffect } from 'react';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';

import { initAudioMode } from '@/utils/audioControl';

export { ErrorBoundary } from 'expo-router';

// Configure Reanimated logger: disable strict mode to avoid noisy render warnings
configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

// Initialize global audio session for games (non-ducking, mix-with-others)
initAudioMode();

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    LilitaOne: require('@assets/fonts/LilitaOne-Regular.ttf'),
    // Uncomment these below once you download them into your fonts folder:
    // Poppins: require("@assets/fonts/Poppins-Regular.ttf"),
    // PoppinsBold: require("@assets/fonts/Poppins-Bold.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      // Hide the splash screen once fonts are loaded
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null; // Wait for fonts to load
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ title: 'Welcome' }} />
      <Stack.Screen name="(tabs)" options={{ title: 'Main' }} />
    </Stack>
  );
}
