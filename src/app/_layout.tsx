// Root layout: loads the Onest font and the welcome pictures, provides the store, draws the
// phone frame on a wide browser window, and sets up the screen stack (no headers).
// The three tabs live in (tabs)/. The leave and payslip steps are stack screens on top of them,
// so they slide in without the nav bar, like in Figma.
import { Onest_400Regular, Onest_600SemiBold, Onest_700Bold, useFonts } from '@expo-google-fonts/onest';
import { Asset } from 'expo-asset';
import { Stack } from 'expo-router/js-stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { DeviceFrame } from '@/components/DeviceFrame';
import { colors } from '@/constants/theme';
import { WELCOME } from '@/data/myhr';
import { fadeSlide, screenTransitionSpec } from '@/lib/transitions';
import { StoreProvider } from '@/store/myhr';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Onest_400Regular, Onest_600SemiBold, Onest_700Bold });

  // Download the 3D welcome pictures first, so they don't pop in after the text.
  const [imagesReady, setImagesReady] = useState(false);
  useEffect(() => {
    Asset.loadAsync(WELCOME.flatMap((w) => w.art.map((a) => a[0] as number))).finally(() => setImagesReady(true));
  }, []);

  const ready = (fontsLoaded || !!fontError) && imagesReady;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <DeviceFrame>
        <Stack
          screenOptions={{
            headerShown: false,
            // The JS stack turns animations off on the web by default; switch them on, then use our own.
            animation: 'default',
            cardStyle: { backgroundColor: colors.background },
            cardStyleInterpolator: fadeSlide,
            transitionSpec: screenTransitionSpec,
            cardOverlayEnabled: false,
            cardShadowEnabled: false,
          }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="welcome/[step]" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="leave/dates" />
          <Stack.Screen name="leave/review" />
          <Stack.Screen name="leave/sending" options={{ gestureEnabled: false }} />
          <Stack.Screen name="leave/sent" options={{ gestureEnabled: false }} />
          <Stack.Screen name="payslips/october" />
          <Stack.Screen name="payslips/late" />
          <Stack.Screen name="payslips/sent" options={{ gestureEnabled: false }} />
        </Stack>
      </DeviceFrame>
    </StoreProvider>
  );
}
