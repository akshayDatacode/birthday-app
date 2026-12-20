import React, { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

const BITS = ['❤️', '💖', '💕', '🎉', '✨', '🌸', '💗', '🎊'];

function Bit({ e, sx, dx, dy, size, delay, spin, duration }: { e: string; sx: number; dx: number; dy: number; size: number; delay: number; spin: number; duration: number }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.quad) })); }, []);
  const st = useAnimatedStyle(() => ({
    opacity: p.value === 0 ? 0 : 1 - Math.max(0, (p.value - 0.7) / 0.3),
    transform: [
      { translateX: sx + dx * p.value },
      // up burst, then gravity
      { translateY: -dy * Math.sin(p.value * Math.PI * 0.75) + p.value * p.value * 260 },
      { rotate: `${spin * p.value}deg` },
      { scale: 0.4 + Math.min(1, p.value * 4) * 0.6 },
    ],
  }));
  return <Animated.Text style={[s.bit, { fontSize: size }, st]}>{e}</Animated.Text>;
}

/** One-shot celebration burst. Re-mount (change `key`) to fire again. */
export function Confetti({ count = 26, emojis = BITS, originY = 0.55 }: { count?: number; emojis?: string[]; originY?: number }) {
  const { width, height } = useWindowDimensions();
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => ({
    e: emojis[i % emojis.length],
    sx: width / 2 - 12,
    dx: (Math.random() - 0.5) * width * 1.1,
    dy: 180 + Math.random() * height * 0.35,
    size: 16 + Math.random() * 16,
    delay: Math.random() * 180,
    spin: (Math.random() - 0.5) * 720,
    duration: 1400 + Math.random() * 900,
  })), []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { top: height * originY }]}>
      {bits.map((b, i) => <Bit key={i} {...b} />)}
    </View>
  );
}
const s = StyleSheet.create({ bit: { position: 'absolute', left: 0, top: 0 } });
