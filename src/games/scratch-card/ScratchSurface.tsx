import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GestureResponderEvent, StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';
import { Txt } from '../../components';
import { colors } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

const COLS = 12, ROWS = 9;

/**
 * A scratch-off layer: drag a finger over it to clear cells.
 * Once `threshold` of the surface is cleared, the rest dissolves and `onRevealed` fires.
 * Uses a grid of cells (no native canvas needed), so it works everywhere and stays fast.
 */
export function ScratchSurface({ children, width, height, onRevealed, palette = 'silver', label = 'Scratch here ✨', threshold = 0.5, style, testID }: {
  children: React.ReactNode; width: number; height: number; onRevealed?: () => void; palette?: 'silver' | 'gold' | 'rose'; label?: string; threshold?: number; style?: StyleProp<ViewStyle>; testID?: string;
}) {
  const [cleared, setCleared] = useState<Set<number>>(() => new Set());
  const [revealed, setRevealed] = useState(false);
  const fired = useRef(false);
  const lastBuzz = useRef(0);
  const cw = width / COLS, ch = height / ROWS;
  const tones = useMemo(() => {
    const base = palette === 'gold' ? ['#E6C068', '#D4A373', '#F1D28A'] : palette === 'rose' ? ['#E8B4B8', '#D99AA5', '#F2C7CC'] : ['#C9C3CF', '#B9B2C1', '#DAD5DF'];
    return Array.from({ length: COLS * ROWS }, (_, i) => base[(i * 7 + (i % COLS)) % base.length]);
  }, [palette]);

  const scratchAt = (x: number, y: number) => {
    if (revealed) return;
    const c0 = Math.floor(x / cw), r0 = Math.floor(y / ch);
    const hits: number[] = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (Math.abs(dr) + Math.abs(dc) > 1) continue; // plus-shaped brush
      const r = r0 + dr, c = c0 + dc;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS) hits.push(r * COLS + c);
    }
    setCleared(prev => {
      if (hits.every(h => prev.has(h))) return prev;
      const next = new Set(prev);
      hits.forEach(h => next.add(h));
      return next;
    });
    const now = Date.now();
    if (now - lastBuzz.current > 90) { lastBuzz.current = now; haptic.light(); }
  };
  const handle = (e: GestureResponderEvent) => scratchAt(e.nativeEvent.locationX, e.nativeEvent.locationY);

  const ratio = cleared.size / (COLS * ROWS);
  useEffect(() => {
    if (fired.current || ratio < threshold) return;
    fired.current = true;
    setRevealed(true);
    haptic.success();
    onRevealed?.();
  }, [ratio]);

  return (
    <View style={[{ width, height, borderRadius: 18, overflow: 'hidden' }, style]}>
      {children}
      {!revealed && (
        <Animated.View exiting={FadeOut.duration(500)} style={StyleSheet.absoluteFill}>
          {/* the touch layer sits on top so locationX/Y are always relative to the card */}
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {tones.map((bg, i) => (
              <View key={i} style={{ position: 'absolute', left: (i % COLS) * cw, top: Math.floor(i / COLS) * ch, width: cw + 0.6, height: ch + 0.6, backgroundColor: bg, opacity: cleared.has(i) ? 0 : 1 }} />
            ))}
            {ratio < 0.12 && <View style={s.labelWrap}><Txt variant="title" color={palette === 'gold' ? colors.burgundyDeep : colors.burgundy}>{label}</Txt></View>}
          </View>
          <View
            testID={testID}
            style={StyleSheet.absoluteFill}
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
            onResponderGrant={handle}
            onResponderMove={handle}
          />
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  labelWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
