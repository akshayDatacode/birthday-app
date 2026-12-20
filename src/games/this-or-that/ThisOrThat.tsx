import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, GlassCard, PressableScale, Txt } from '../../components';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';
import { Dots, GameProps, ResultPanel, useOnce } from '../shared';

/** Game 8 – This or That: pick one, then see what I picked. */
export function ThisOrThat({ onFinish, mode }: GameProps) {
  const qs = cfg.arcade.thisOrThat;
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<('a' | 'b')[]>([]);
  const done = i >= qs.length;
  const matches = picks.filter((p, k) => p === qs[k].mine).length;
  useOnce(done, () => onFinish({ won: true, score: matches, max: qs.length }));
  const restart = () => { setI(0); setPicks([]); };

  if (done) {
    const res = [...cfg.arcade.thisOrThatResults].reverse().find(r => matches >= r.min)!;
    return (
      <ResultPanel emoji={matches >= 6 ? '💞' : '🧲'} title={`${matches} of ${qs.length} matched`} text={res.text} onReplay={mode === 'mission' ? undefined : restart}>
        <View style={{ alignSelf: 'stretch', gap: 6 }}>
          {qs.map((q, k) => {
            const her = picks[k] === 'a' ? q.a : q.b;
            return <Txt key={k} variant="small">{picks[k] === q.mine ? '💞' : '↔️'} {her}{picks[k] !== q.mine ? `  (me: ${q.mine === 'a' ? q.a : q.b})` : ''}</Txt>;
          })}
        </View>
      </ResultPanel>
    );
  }
  const q = qs[i];
  const pick = picks[i];
  const choose = (p: 'a' | 'b') => { if (pick) return; haptic.medium(); setPicks(ps => { const n = [...ps]; n[i] = p; return n; }); };
  const Card = ({ side }: { side: 'a' | 'b' }) => {
    const label = side === 'a' ? q.a : q.b;
    const [emoji, ...rest] = label.split(' ');
    const sel = pick === side, mine = pick && q.mine === side;
    return (
      <PressableScale onPress={() => choose(side)} style={{ flex: 1 }} testID={`pick-${side}`}>
        <LinearGradient colors={sel ? ['#6D1230', '#B76E79'] : ['#FFFFFF', '#FBE3EC']} style={[s.card, pick && !sel && { opacity: 0.55 }]}>
          <Txt style={{ fontSize: 52 }}>{emoji}</Txt>
          <Txt variant="title" center color={sel ? colors.cream : colors.burgundy}>{rest.join(' ')}</Txt>
          {mine ? <Animated.View entering={ZoomIn} style={s.mine}><Txt variant="caption" color={colors.burgundy}>{cfg.myName}'s pick</Txt></Animated.View> : null}
        </LinearGradient>
      </PressableScale>
    );
  };
  return (
    <View style={{ gap: 16 }}>
      <Dots total={qs.length} index={i} />
      <Txt variant="h1" center>This… or that?</Txt>
      <Animated.View key={i} entering={FadeInDown.springify().damping(15)} style={s.row}>
        <Card side="a" />
        <View style={s.or}><Txt variant="label" color={colors.cream}>or</Txt></View>
        <Card side="b" />
      </Animated.View>
      {pick && (
        <Animated.View entering={FadeIn} style={{ gap: 10 }}>
          <GlassCard><Txt variant="italic" center>{pick === q.mine ? 'Same pick! Great minds… and cute hearts 💞' : `Hmm, main to ${q.mine === 'a' ? q.a : q.b} bolta. Par aapke saath kuch bhi chalega 😌`}</Txt></GlassCard>
          <Button label={i + 1 < qs.length ? 'Next' : 'See our match'} icon="→" onPress={() => setI(i + 1)} testID="next" />
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  card: { borderRadius: radius.lg, paddingVertical: 26, paddingHorizontal: 8, alignItems: 'center', gap: 8, minHeight: 170, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.glassBorder },
  or: { position: 'absolute', left: '50%', marginLeft: -18, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.roseGold, alignItems: 'center', justifyContent: 'center', zIndex: 2, borderWidth: 2, borderColor: colors.cream },
  mine: { position: 'absolute', top: 8, backgroundColor: colors.goldBright, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
});
