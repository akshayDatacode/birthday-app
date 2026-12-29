import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
// Import single weights only, so the APK doesn't bundle every font file.
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display/700Bold';
import { PlayfairDisplay_600SemiBold_Italic } from '@expo-google-fonts/playfair-display/600SemiBold_Italic';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { GreatVibes_400Regular } from '@expo-google-fonts/great-vibes/400Regular';
import { GameProvider, useGame } from '../hooks/useGame';
import { AccountProvider, useAccount } from '../hooks/useAccount';
import { MusicProvider } from '../hooks/useMusic';
import { RewardProvider } from '../hooks/useReward';
import { AchievementToast } from '../components/AchievementToast';
import { colors, gradients } from '../utils/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Loading() {
  const s = useSharedValue(1);
  useEffect(() => { s.value = withRepeat(withSequence(withTiming(1.25, { duration: 380 }), withTiming(1, { duration: 520 })), -1); }, []);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={gradients.background} style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Animated.Text style={[{ fontSize: 64 }, a]}>💖</Animated.Text>
      </LinearGradient>
    </View>
  );
}

function Navigator({ fontsReady }: { fontsReady: boolean }) {
  const { ready } = useGame();
  const { needsWelcome } = useAccount();
  const router = useRouter();
  const pathname = usePathname();
  const all = ready && fontsReady;
  useEffect(() => { if (all) SplashScreen.hideAsync().catch(() => {}); }, [all]);
  // Offer login once, and only from the home screen, so deep links still open where they should.
  useEffect(() => { if (all && needsWelcome && pathname === '/') router.replace('/login'); }, [all, needsWelcome, pathname, router]);
  if (!all) return <Loading />;
  return (
    <>
      <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom', contentStyle: { backgroundColor: colors.cream } }}>
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="happiness" options={{ presentation: 'transparentModal', animation: 'fade' }} />
      </Stack>
      <AchievementToast />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    PlayfairDisplay_700Bold, PlayfairDisplay_600SemiBold_Italic, Nunito_400Regular, Nunito_600SemiBold, Nunito_800ExtraBold, GreatVibes_400Regular,
  });
  return (
    <GameProvider>
     <AccountProvider>
      <MusicProvider>
        <RewardProvider>
          <StatusBar style="dark" />
          {/* If fonts ever fail to load, carry on with system fonts rather than a blank screen. */}
          <Navigator fontsReady={loaded || !!error} />
        </RewardProvider>
      </MusicProvider>
     </AccountProvider>
    </GameProvider>
  );
}
