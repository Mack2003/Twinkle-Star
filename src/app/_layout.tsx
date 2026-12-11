import { useEffect, useState } from 'react';

import { useFonts } from 'expo-font';
import { Stack, usePathname } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';

import { setStaticMusicRoute } from '@/audio/MusicManager';
import { CRITICAL_STARTUP_FONTS } from '@/constants/startupAssets';
import {
  preloadHighPriorityStartupAssets,
  warmDeferredBackgroundAssets,
} from '@/utils/startupLoader';

export { ErrorBoundary } from 'expo-router';

// Configure Reanimated logger: disable strict mode to avoid noisy render warnings
configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

// Prevent the splash screen from auto-hiding until every high-priority asset is loaded.
SplashScreen.preventAutoHideAsync();

function StaticBackgroundMusicCoordinator() {
  const pathname = usePathname();

  useEffect(() => {
    setStaticMusicRoute(pathname);
  }, [pathname]);

  return null;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(CRITICAL_STARTUP_FONTS);
  const [assetsReady, setAssetsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    preloadHighPriorityStartupAssets().finally(() => {
      if (isMounted) {
        setAssetsReady(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const appIsReady = (fontsLoaded || Boolean(fontError)) && assetsReady;

  useEffect(() => {
    if (appIsReady) {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
      SplashScreen.hideAsync();
      void warmDeferredBackgroundAssets();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <>
      <StaticBackgroundMusicCoordinator />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ title: 'Welcome' }} />
        <Stack.Screen name="(tabs)" options={{ title: 'Main' }} />
      </Stack>
    </>
  );
}
