import React, { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

const DEFAULT = ['💗', '💕', '🤍', '💞', '🌸', '✨'];

function Heart({ e, x, size, duration, delay, sway, h, opacity }: { e: string; x: number; size: number; duration: number; delay: number; sway: number; h: number; opacity: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false));
  }, []);
  const st = useAnimatedStyle(() => ({
    opacity: p.value < 0.1 ? (p.value / 0.1) * opacity : p.value > 0.85 ? ((1 - p.value) / 0.15) * opacity : opacity,
    transform: [
      { translateY: h + 40 - p.value * (h + 120) },
      { translateX: Math.sin(p.value * Math.PI * 4) * sway },
      { rotate: `${Math.sin(p.value * Math.PI * 2) * 18}deg` },
    ],
  }));
  return <Animated.Text style={[{ position: 'absolute', left: x, top: 0, fontSize: size }, st]}>{e}</Animated.Text>;
}

/** Ambient floating hearts. Cheap: transforms only, all on the UI thread. */
export function FloatingHearts({ count = 10, emojis = DEFAULT, opacity = 0.5 }: { count?: number; emojis?: string[]; opacity?: number }) {
  const { width, height } = useWindowDimensions();
  const items = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      e: emojis[i % emojis.length],
      x: Math.random() * (width - 30),
      size: 12 + Math.random() * 18,
      duration: 9000 + Math.random() * 9000,
      delay: Math.random() * 8000,
      sway: 8 + Math.random() * 18,
    })),
    [count, width],
  );
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {items.map((it, i) => <Heart key={i} {...it} h={height} opacity={opacity} />)}
    </View>
  );
}
