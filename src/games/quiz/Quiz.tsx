import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import type { Quiz as QuizT } from '../../config/types';
import { Button, GlassCard, PressableScale, Txt } from '../../components';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';
import { Dots, ResultPanel, useOnce, useShake } from '../shared';

/** Multiple-choice quiz with instant feedback. `onFinish` gets the score. */
export function Quiz({ quiz, onFinish, passMin = 0, allowReplay = true }: { quiz: QuizT; onFinish: (score: number, max: number) => void; passMin?: number; allowReplay?: boolean }) {
  const qs = quiz.questions;
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<(boolean | null)[]>([]);
  const { style: shakeStyle, shake } = useShake();
  const score = results.filter(Boolean).length;
  const done = i >= qs.length;
  useOnce(done, () => onFinish(score, qs.length));

  if (done) {
    const res = [...quiz.results].sort((a, b) => b.min - a.min).find(r => score >= r.min) ?? quiz.results[0];
    const perfect = score === qs.length;
    return (
      <ResultPanel emoji={perfect ? '🏆' : score >= passMin ? '💖' : '📚'} title={perfect ? 'Perfect score!' : 'Quiz complete'} score={`${score} / ${qs.length}`} text={res.text}
        onReplay={allowReplay || score < passMin ? () => { setI(0); setResults([]); setPicked(null); } : undefined} />
    );
  }
  const q = qs[i];
  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === q.answer;
    if (ok) haptic.success(); else { haptic.error(); shake(); }
    setResults(r => { const n = [...r]; n[i] = ok; return n; });
  };
  return (
    <View style={{ gap: 14 }}>
      <Dots total={qs.length} index={i} results={results} />
      <Animated.View key={i} entering={FadeInDown.springify().damping(16)}>
        <GlassCard strong style={{ gap: 6 }}>
          <Txt variant="label">Question {i + 1} of {qs.length}</Txt>
          <Txt variant="h2">{q.q}</Txt>
        </GlassCard>
      </Animated.View>
      <Animated.View style={[{ gap: 10 }, shakeStyle]}>
        {q.options.map((o, k) => {
          const st = picked === null ? null : k === q.answer ? 'right' : k === picked ? 'wrong' : 'dim';
          return (
            <PressableScale key={k} onPress={() => choose(k)} testID={`option-${k}`} style={[s.opt, st === 'right' && s.right, st === 'wrong' && s.wrong, st === 'dim' && { opacity: 0.5 }]}>
              <View style={s.letter}><Txt variant="caption" color={colors.burgundy}>{String.fromCharCode(65 + k)}</Txt></View>
              <Txt variant="title" style={{ flex: 1 }}>{o}</Txt>
              {st === 'right' ? <Txt>✅</Txt> : st === 'wrong' ? <Txt>❌</Txt> : null}
            </PressableScale>
          );
        })}
      </Animated.View>
      {picked !== null && (
        <Animated.View entering={FadeIn} style={{ gap: 10 }}>
          {q.reveal ? <Txt variant="italic" center>{q.reveal}</Txt> : <Txt variant="italic" center>{picked === q.answer ? 'Sahi jawab! 💞' : 'Oops! Koi baat nahi, pyaar mein sab maaf 😌'}</Txt>}
          <Button label={i + 1 < qs.length ? 'Next question' : 'See result'} icon="→" onPress={() => { setPicked(null); setI(i + 1); }} testID="next" />
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.78)', borderRadius: radius.md, paddingVertical: 13, paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.glassBorder },
  letter: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.blush, alignItems: 'center', justifyContent: 'center' },
  right: { backgroundColor: '#E6F4EC', borderColor: colors.success },
  wrong: { backgroundColor: '#FDECEC', borderColor: colors.danger },
});
