import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, GlassCard, PressableScale, Txt } from '../../components';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';
import { Dots, GameProps, ResultPanel, useOnce } from '../shared';

type Vote = 'her' | 'him' | 'both';

function Gavel({ hit }: { hit: number }) {
  const r = useSharedValue(0);
  useEffect(() => { if (hit) r.value = withSequence(withTiming(-35, { duration: 120 }), withSpring(0, { damping: 6 })); }, [hit]);
  const st = useAnimatedStyle(() => ({ transform: [{ rotate: `${r.value}deg` }] }));
  return <Animated.Text style={[{ fontSize: 46 }, st]}>⚖️</Animated.Text>;
}

/** Game 3 – Relationship Court: funny "who is more…" verdicts. No wrong answers, only evidence. */
export function RelationshipCourt({ onFinish, mode }: GameProps) {
  const qs = cfg.arcade.relationshipCourt;
  const [i, setI] = useState(0);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [hit, setHit] = useState(0);
  const done = i >= qs.length;
  useOnce(done, () => onFinish({ won: true, score: votes.length, max: qs.length }));
  const restart = () => { setI(0); setVotes([]); };

  if (done) {
    const her = votes.filter(v => v === 'her').length, him = votes.filter(v => v === 'him').length;
    const text = her > him ? cfg.arcade.courtResult.herWins : him > her ? cfg.arcade.courtResult.himWins : cfg.arcade.courtResult.tie;
    return (
      <ResultPanel emoji="👩‍⚖️" title="The court has spoken" score={`${cfg.herName} ${her} · ${him} ${cfg.myName} · Both ${votes.length - her - him}`} text={text} onReplay={mode === 'mission' ? undefined : restart} />
    );
  }
  const q = qs[i];
  const vote = votes[i];
  const cast = (v: Vote) => { if (vote) return; haptic.heavy(); setHit(h => h + 1); setVotes(vs => { const n = [...vs]; n[i] = v; return n; }); };
  const opts: { v: Vote; label: string }[] = [
    { v: 'her', label: `👸 ${cfg.herName}` }, { v: 'him', label: `🤴 ${cfg.myName}` }, { v: 'both', label: '👫 Dono' },
  ];
  return (
    <View style={{ gap: 14 }}>
      <Dots total={qs.length} index={i} />
      <Animated.View key={i} entering={FadeInDown.springify().damping(16)}>
        <GlassCard strong style={{ alignItems: 'center', gap: 8 }}>
          <Gavel hit={hit} />
          <Txt variant="label">Case #{i + 1}</Txt>
          <Txt variant="h1" center>{q.q}</Txt>
        </GlassCard>
      </Animated.View>
      <View style={s.row}>
        {opts.map(o => (
          <PressableScale key={o.v} onPress={() => cast(o.v)} testID={`vote-${o.v}`} style={[s.opt, vote === o.v && s.sel, vote && vote !== o.v && { opacity: 0.45 }]}>
            <Txt variant="title" center color={vote === o.v ? colors.cream : colors.burgundy}>{o.label}</Txt>
          </PressableScale>
        ))}
      </View>
      {vote && (
        <Animated.View entering={FadeIn} style={{ gap: 10 }}>
          <GlassCard tint="rgba(255,248,241,0.9)"><Txt variant="label">Verdict</Txt><Txt variant="italic">{q.verdict[vote]}</Txt></GlassCard>
          <Button label={i + 1 < qs.length ? 'Next case' : 'Final verdict'} icon="→" onPress={() => setI(i + 1)} testID="next" />
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  opt: { flex: 1, backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: radius.md, paddingVertical: 16, paddingHorizontal: 6, borderWidth: 1.5, borderColor: colors.glassBorder },
  sel: { backgroundColor: colors.burgundy, borderColor: colors.burgundy },
});
