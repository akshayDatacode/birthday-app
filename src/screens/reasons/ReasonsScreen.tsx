import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, ZoomIn, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, GlassCard, PressableScale, ProgressBar, Screen, Txt } from '../../components';
import { useGame } from '../../hooks/useGame';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

function JarHeart({ left, top, delay, e }: { left: number; top: number; delay: number; e: string }) {
  const y = useSharedValue(0);
  useEffect(() => { y.value = withDelay(delay, withRepeat(withSequence(withTiming(-10, { duration: 1400, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) })), -1)); }, []);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.Text style={[{ position: 'absolute', left, top, fontSize: 22 }, st]}>{e}</Animated.Text>;
}

/** The digital love jar: 100 reasons, no repeats until all have been seen. */
export default function ReasonsScreen() {
  const { state, draw } = useGame();
  const history = state.bags.reasons?.history.filter(i => i < cfg.reasons.length) ?? [];
  const [current, setCurrent] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const shake = useSharedValue(0);
  const fly = useSharedValue(0);
  const jarSt = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.value}deg` }] }));
  const flySt = useAnimatedStyle(() => ({ opacity: fly.value === 0 ? 0 : 1 - fly.value, transform: [{ translateY: -fly.value * 120 }, { scale: 1 + fly.value }] }));
  const hearts = useMemo(() => Array.from({ length: 12 }, (_, i) => ({ left: 18 + (i % 4) * 30 + (i % 2) * 6, top: 50 + Math.floor(i / 4) * 34, delay: i * 140, e: ['💗', '💕', '💖', '💞'][i % 4] })), []);

  const tap = () => {
    haptic.medium();
    shake.value = withSequence(withTiming(-7, { duration: 70 }), withTiming(7, { duration: 90 }), withTiming(-4, { duration: 70 }), withSpring(0));
    fly.value = 0;
    fly.value = withTiming(1, { duration: 700 });
    setCurrent(draw('reasons', cfg.reasons.length));
  };
  const n = history.length;
  return (
    <Screen title="100 Reasons" subtitle="Why I love you">
      <View style={{ alignItems: 'center', gap: 10 }}>
        <Txt variant="title" testID="reasons-count">Reasons discovered: {n}/{cfg.reasons.length}</Txt>
        <ProgressBar value={n / cfg.reasons.length} />
        <PressableScale onPress={tap} silent testID="love-jar" accessibilityLabel="Love jar, tap for a reason">
          <Animated.View style={[s.jarWrap, jarSt]}>
            <View style={s.lid}><Txt variant="caption" color={colors.cream}>LOVE</Txt></View>
            <View style={s.jar}>
              {hearts.map((h, i) => <JarHeart key={i} {...h} />)}
              <View style={s.shine} />
            </View>
          </Animated.View>
          <Animated.Text style={[s.fly, flySt]}>💖</Animated.Text>
        </PressableScale>
        <Txt variant="small">{current === null ? 'Tap the jar to pull out a reason' : 'Tap again for another'}</Txt>
      </View>
      {current !== null && (
        <Animated.View key={`${current}-${n}`} entering={ZoomIn.springify().damping(14)}>
          <GlassCard strong style={{ alignItems: 'center', gap: 8 }}>
            <Txt variant="label">Reason #{current + 1}</Txt>
            <Txt variant="h2" center testID="reason-text">{cfg.reasons[current]}</Txt>
            {n >= cfg.reasons.length ? <Txt variant="caption" center>All 100 discovered! The jar refills forever 💞</Txt> : null}
          </GlassCard>
        </Animated.View>
      )}
      {n > 0 && (
        <View style={{ gap: 8 }}>
          <Button variant="ghost" small label={showAll ? 'Hide discovered reasons' : `Revisit discovered reasons (${n})`} icon="📜" onPress={() => setShowAll(v => !v)} testID="revisit" />
          {showAll && [...history].reverse().map((r, k) => (
            <Animated.View key={r} entering={FadeInDown.delay(Math.min(k, 10) * 30)}>
              <View style={s.item}><Txt variant="caption" color={colors.roseGold}>#{r + 1}</Txt><Txt style={{ flex: 1 }}>{cfg.reasons[r]}</Txt></View>
            </Animated.View>
          ))}
        </View>
      )}
      {n === 0 && <Animated.View entering={FadeIn.delay(400)}><Txt variant="italic" center color={colors.textSoft}>100 little notes are waiting inside. Each one is true.</Txt></Animated.View>}
    </Screen>
  );
}

const s = StyleSheet.create({
  jarWrap: { alignItems: 'center', marginTop: 12 },
  lid: { width: 130, height: 28, borderRadius: 8, backgroundColor: colors.roseGold, alignItems: 'center', justifyContent: 'center', zIndex: 2, marginBottom: -6, borderWidth: 2, borderColor: '#9C5A64' },
  jar: { width: 170, height: 200, borderRadius: 46, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: 'rgba(255,255,255,0.45)', borderWidth: 3, borderColor: 'rgba(255,255,255,0.95)', overflow: 'hidden' },
  shine: { position: 'absolute', left: 14, top: 18, width: 14, height: 120, borderRadius: 7, backgroundColor: 'rgba(255,255,255,0.7)' },
  fly: { position: 'absolute', alignSelf: 'center', top: 30, fontSize: 40 },
  item: { flexDirection: 'row', gap: 10, backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: radius.md, padding: 12 },
});
