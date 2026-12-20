import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, GlassCard, PressableScale, Txt } from '../../components';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';
import { Dots, GameProps, ResultPanel, useOnce, useShake } from '../shared';

const PASS = 6;

/** Game 2 – Emoji Love Decoder: guess the romantic situation hidden in emojis. */
export function EmojiDecoder({ onFinish, mode }: GameProps) {
  const qs = cfg.arcade.emojiDecoder;
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<(boolean | null)[]>([]);
  const { style: shakeStyle, shake } = useShake();
  const score = results.filter(Boolean).length;
  const done = i >= qs.length;
  useOnce(done, () => onFinish({ won: score >= PASS, score, max: qs.length }));

  const restart = () => { setI(0); setPicked(null); setResults([]); };
  if (done) {
    const won = score >= PASS;
    const text = score === qs.length ? 'Perfect! Aap emojis mein bhi meri feelings padh leti ho 🧠💞'
      : won ? 'Decoder Queen! Bas ek-do galti… chalega, cute ho 😌' : `Hmm, ${PASS} chahiye the. Emojis thode tricky the na? 😜`;
    return <ResultPanel emoji={won ? '🕵️‍♀️' : '🤔'} title={won ? 'Decoded!' : 'Almost decoded'} score={`${score} / ${qs.length}`} text={text} onReplay={mode === 'mission' && won ? undefined : restart} />;
  }
  const q = qs[i];
  const answer = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === q.answer;
    if (ok) haptic.success(); else { haptic.error(); shake(); }
    setResults(r => { const n = [...r]; n[i] = ok; return n; });
  };
  const ok = picked === q.answer;
  return (
    <View style={{ gap: 14 }}>
      <Dots total={qs.length} index={i} results={results} />
      <Animated.View key={i} entering={FadeInDown.springify().damping(16)}>
        <GlassCard strong style={{ alignItems: 'center', gap: 6 }}>
          <Txt variant="label">Puzzle {i + 1} of {qs.length}</Txt>
          <Animated.Text entering={ZoomIn.delay(100).springify()} style={s.emoji} testID="emoji-clue">{q.emoji}</Animated.Text>
          <Txt variant="small">What does this mean?</Txt>
        </GlassCard>
      </Animated.View>
      <Animated.View style={[{ gap: 10 }, shakeStyle]}>
        {q.options.map((o, k) => {
          const state = picked === null ? 'idle' : k === q.answer ? 'right' : k === picked ? 'wrong' : 'dim';
          return (
            <PressableScale key={k} onPress={() => answer(k)} disabled={picked !== null && state === 'dim'} testID={`option-${k}`}
              style={[s.opt, state === 'right' && s.right, state === 'wrong' && s.wrong]}>
              <Txt variant="title" color={state === 'right' ? colors.success : state === 'wrong' ? colors.danger : colors.burgundy}>{o}</Txt>
            </PressableScale>
          );
        })}
      </Animated.View>
      {picked !== null && (
        <Animated.View entering={FadeIn} style={{ gap: 10 }}>
          <Txt variant="italic" center color={ok ? colors.success : colors.roseGold}>{ok ? q.right : q.wrong}</Txt>
          <Button label={i + 1 < qs.length ? 'Next puzzle' : 'See result'} icon="→" onPress={() => { setPicked(null); setI(i + 1); }} testID="next" />
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  emoji: { fontSize: 50, letterSpacing: 4, textAlign: 'center', marginVertical: 6 },
  opt: { backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 16, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.95)' },
  right: { backgroundColor: '#E6F4EC', borderColor: colors.success },
  wrong: { backgroundColor: '#FDECEC', borderColor: colors.danger },
});
