import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { Button } from '../../components';
import { colors } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

const PALETTE = ['#F7C6D4', '#E4D6F7', '#FFE0B2', '#F8BBD0', '#D1C4E9', '#FCE4EC', '#E8B4B8', '#EDE7F6'];

function slice(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1} Z`;
}

/** Animated prize wheel. The pointer is at the top; `onResult` gets the winning index after the spin. */
export function Wheel({ segments, size = 300, onResult, spinLabel = 'Spin the wheel', disabled }: { segments: string[]; size?: number; onResult: (index: number) => void; spinLabel?: string; disabled?: boolean }) {
  const rot = useSharedValue(0);
  const total = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const n = segments.length, seg = (2 * Math.PI) / n, r = size / 2;
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    haptic.medium();
    const idx = Math.floor(Math.random() * n);
    const segDeg = 360 / n;
    // land in the middle-ish of segment idx, under the top pointer
    const jitter = (Math.random() - 0.5) * segDeg * 0.6;
    const target = 360 - (idx * segDeg + segDeg / 2) + jitter;
    const current = ((total.current % 360) + 360) % 360;
    const delta = 360 * 5 + ((target - current + 360) % 360);
    total.current += delta;
    rot.value = withTiming(total.current, { duration: 4200, easing: Easing.out(Easing.cubic) });
    setTimeout(() => { setSpinning(false); haptic.success(); onResult(idx); }, 4300);
  };

  return (
    <View style={{ alignItems: 'center', gap: 18 }}>
      <View style={{ width: size, height: size + 14 }}>
        <View style={s.pointer}><View style={s.tri} /></View>
        <Animated.View style={[{ width: size, height: size, marginTop: 14 }, style]} testID="wheel">
          <Svg width={size} height={size}>
            <Circle cx={r} cy={r} r={r - 1} fill={colors.roseGold} />
            <G>
              {segments.map((label, i) => {
                const mid = i * seg + seg / 2;
                const tx = r + (r * 0.66) * Math.sin(mid), ty = r - (r * 0.66) * Math.cos(mid);
                return (
                  <G key={i}>
                    <Path d={slice(r, r, r - 6, i * seg, (i + 1) * seg)} fill={PALETTE[i % PALETTE.length]} stroke="#fff" strokeWidth={2} />
                    <SvgText x={tx} y={ty + 9} fontSize={size / 11} textAnchor="middle" transform={`rotate(${(mid * 180) / Math.PI} ${tx} ${ty})`}>
                      {label.split(' ')[0]}
                    </SvgText>
                  </G>
                );
              })}
            </G>
            <Circle cx={r} cy={r} r={size * 0.11} fill={colors.burgundy} stroke="#fff" strokeWidth={3} />
            <SvgText x={r} y={r + 7} fontSize={20} textAnchor="middle">❤️</SvgText>
          </Svg>
        </Animated.View>
      </View>
      <Button label={spinning ? 'Spinning…' : spinLabel} icon="🎡" onPress={spin} disabled={spinning || disabled} style={{ alignSelf: 'stretch' }} testID="spin" />
    </View>
  );
}

const s = StyleSheet.create({
  pointer: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', zIndex: 3 },
  tri: { width: 0, height: 0, borderLeftWidth: 14, borderRightWidth: 14, borderTopWidth: 26, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: colors.burgundy },
});
