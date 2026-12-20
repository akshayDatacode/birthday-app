import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import { Button, GlassCard, Txt } from '../components';
import { colors } from '../utils/theme';

export type GameResult = { won: boolean; score: number; max: number };
export type GameProps = {
  /** called once when a round ends */
  onFinish: (r: GameResult) => void;
  /** in a mission, the result panel shows "Continue" instead of only "Play again" */
  mode?: 'arcade' | 'mission';
};

/** Horizontal shake for wrong answers: call `shake()`, spread `style`. */
export function useShake() {
  const x = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const shake = () => {
    x.value = withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 70 }), withTiming(-6, { duration: 60 }), withTiming(6, { duration: 60 }), withTiming(0, { duration: 50 }));
  };
  return { style, shake };
}

export function ResultPanel({ emoji, title, text, score, onReplay, children }: { emoji: string; title: string; text: string; score?: string; onReplay?: () => void; children?: React.ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.springify().damping(15)}>
      <GlassCard strong style={{ alignItems: 'center', gap: 12 }}>
        <Animated.Text entering={ZoomIn.delay(150).springify()} style={{ fontSize: 64 }}>{emoji}</Animated.Text>
        <Txt variant="h1" center>{title}</Txt>
        {score ? <View style={s.score}><Txt variant="title" color={colors.burgundy}>{score}</Txt></View> : null}
        <Txt variant="italic" center>{text}</Txt>
        {children}
        {onReplay ? <Button label="Play again" icon="🔁" variant="soft" onPress={onReplay} style={{ alignSelf: 'stretch' }} testID="play-again" /> : null}
      </GlassCard>
    </Animated.View>
  );
}

/** Row of progress dots for question-based games. */
export function Dots({ total, index, results }: { total: number; index: number; results?: (boolean | null)[] }) {
  return (
    <View style={s.dots}>
      {Array.from({ length: total }, (_, i) => {
        const r = results?.[i];
        const bg = r === true ? colors.success : r === false ? colors.roseGoldLight : i === index ? colors.burgundy : 'rgba(109,18,48,0.18)';
        return <View key={i} style={[s.dot, { backgroundColor: bg }, i === index && { width: 18 }]} />;
      })}
    </View>
  );
}

/** Calls `fn` once when `when` becomes true. */
export function useOnce(when: boolean, fn: () => void) {
  const done = React.useRef(false);
  useEffect(() => { if (when && !done.current) { done.current = true; fn(); } if (!when) done.current = false; }, [when]);
}

const s = StyleSheet.create({
  score: { backgroundColor: colors.blush, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 6 },
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center', flexWrap: 'wrap' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
