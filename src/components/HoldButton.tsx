import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, gradients, radius } from '../utils/theme';
import { haptic } from '../utils/haptics';
import { Txt } from './Typography';

/** Press and HOLD to fill the bar; completes after `ms`. Releasing early drains it. */
export function HoldButton({ label, doneLabel, ms = 1600, onComplete, testID, gold }: { label: string; doneLabel?: string; ms?: number; onComplete: () => void; testID?: string; gold?: boolean }) {
  const p = useSharedValue(0);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));

  const start = () => {
    if (done) return;
    haptic.light();
    p.value = withTiming(1, { duration: ms * (1 - p.value), easing: Easing.linear });
    ticker.current = setInterval(() => haptic.light(), 220);
    timer.current = setTimeout(() => {
      stopTicker();
      setDone(true);
      haptic.success();
      onComplete();
    }, ms * (1 - p.value));
  };
  const stopTicker = () => { if (ticker.current) clearInterval(ticker.current); ticker.current = null; };
  const release = () => {
    if (done) return;
    stopTicker();
    if (timer.current) clearTimeout(timer.current);
    cancelAnimation(p);
    p.value = withTiming(0, { duration: 350 });
  };

  return (
    <Pressable onPressIn={start} onPressOut={release} testID={testID} accessibilityRole="button" accessibilityLabel={label} accessibilityHint="Press and hold">
      <View style={[s.wrap, gold && { borderColor: colors.gold }]}>
        <Animated.View style={[s.fill, fill]}>
          <LinearGradient colors={gold ? gradients.gold : gradients.roseGold} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Txt style={s.label} color={done ? colors.cream : colors.burgundy}>{done ? doneLabel ?? label : label}</Txt>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  wrap: { height: 58, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.roseGold, backgroundColor: 'rgba(255,255,255,0.75)', overflow: 'hidden', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  label: { textAlign: 'center', fontFamily: fonts.bold, fontSize: 15, letterSpacing: 0.5 },
});
