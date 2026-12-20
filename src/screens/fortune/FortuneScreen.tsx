import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, ZoomIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, interpolate } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { GlassCard, PressableScale, Screen, Txt } from '../../components';
import { useGame } from '../../hooks/useGame';
import { colors } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

/** Magical crystal ball with 30+ funny romantic predictions (no repeats until all are seen). */
export default function FortuneScreen() {
  const { state, draw } = useGame();
  const [fortune, setFortune] = useState<number | null>(null);
  const [gazing, setGazing] = useState(false);
  const glow = useSharedValue(0), swirl = useSharedValue(0), shake = useSharedValue(0);
  useEffect(() => {
    glow.value = withRepeat(withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) }), -1, true);
    swirl.value = withRepeat(withTiming(360, { duration: 9000, easing: Easing.linear }), -1);
  }, []);
  const glowSt = useAnimatedStyle(() => ({ opacity: interpolate(glow.value, [0, 1], [0.35, 0.9]), transform: [{ scale: interpolate(glow.value, [0, 1], [0.95, 1.1]) }] }));
  const mistSt = useAnimatedStyle(() => ({ transform: [{ rotate: `${swirl.value}deg` }] }));
  const ballSt = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const seen = state.bags.fortunes?.history.length ?? 0;

  const ask = () => {
    if (gazing) return;
    setGazing(true); setFortune(null); haptic.medium();
    swirl.value = withRepeat(withTiming(swirl.value + 360, { duration: 600, easing: Easing.linear }), 3);
    shake.value = withSequence(...[6, -6, 5, -5, 3, -3, 0].map(v => withTiming(v, { duration: 90 })));
    setTimeout(() => {
      setFortune(draw('fortunes', cfg.fortunes.length));
      setGazing(false); haptic.success();
      swirl.value = withRepeat(withTiming(swirl.value + 360, { duration: 9000, easing: Easing.linear }), -1);
    }, 1900);
  };

  return (
    <Screen title="Birthday Fortune Teller" subtitle="The crystal ball knows all" dark hearts={6}>
      <View style={{ alignItems: 'center', gap: 6, marginTop: 10 }}>
        <Txt variant="italic" center color={colors.blush}>{gazing ? 'The spirits are whispering…' : 'Tap the crystal ball to see your future ✨'}</Txt>
        <PressableScale onPress={ask} silent testID="crystal-ball" accessibilityLabel="Crystal ball" style={{ marginTop: 22 }}>
          <Animated.View style={[s.halo, glowSt]} />
          <Animated.View style={[s.ball, ballSt]}>
            <LinearGradient colors={['#E9D7FF', '#B39DDB', '#6A3D8F']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
            <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }, mistSt]}>
              <Txt style={{ fontSize: 30, opacity: 0.7, position: 'absolute', top: 40, left: 50 }}>✨</Txt>
              <Txt style={{ fontSize: 22, opacity: 0.6, position: 'absolute', bottom: 50, right: 46 }}>💫</Txt>
              <Txt style={{ fontSize: 46, opacity: gazing ? 1 : 0.5 }}>{gazing ? '🌀' : '🔮'}</Txt>
            </Animated.View>
            <View style={s.shine} />
          </Animated.View>
          <View style={s.stand} />
        </PressableScale>
      </View>
      {fortune !== null && (
        <Animated.View key={`${fortune}-${seen}`} entering={ZoomIn.springify().damping(14)}>
          <GlassCard tint="rgba(255,248,241,0.92)" style={{ gap: 8, alignItems: 'center' }}>
            <Txt variant="label">Your fortune</Txt>
            <Txt variant="h2" center testID="fortune-text">{cfg.fortunes[fortune]}</Txt>
          </GlassCard>
        </Animated.View>
      )}
      <Txt variant="caption" center color={colors.roseGoldLight}>Fortunes revealed: {Math.min(seen, cfg.fortunes.length)}/{cfg.fortunes.length}</Txt>
    </Screen>
  );
}

const s = StyleSheet.create({
  halo: { position: 'absolute', alignSelf: 'center', top: -10, width: 250, height: 250, borderRadius: 125, backgroundColor: '#B39DDB' },
  ball: { width: 230, height: 230, borderRadius: 115, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)' },
  shine: { position: 'absolute', top: 26, left: 40, width: 60, height: 34, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.45)', transform: [{ rotate: '-25deg' }] },
  stand: { alignSelf: 'center', width: 140, height: 30, marginTop: -8, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderBottomLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: colors.roseGold },
});
