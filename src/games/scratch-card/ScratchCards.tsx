import React, { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, Txt } from '../../components';
import { colors } from '../../utils/theme';
import { GameProps, ResultPanel, useOnce } from '../shared';
import { ScratchSurface } from './ScratchSurface';

/** Game 5 – Scratch & Reveal: scratch cards hiding compliments, coupons and surprises. */
export function ScratchCards({ onFinish, mode }: GameProps) {
  const cards = cfg.arcade.scratchCards;
  const [i, setI] = useState(0);
  const [shown, setShown] = useState<number[]>([]);
  const { width } = useWindowDimensions();
  const w = Math.min(width - 32, 420), h = w * 0.62;
  const done = i >= cards.length;
  useOnce(done, () => onFinish({ won: true, score: cards.length, max: cards.length }));

  if (done) {
    return (
      <ResultPanel emoji="🎟️" title="All cards scratched!" text="Saare coupons valid hain. Expiry date: kabhi nahi 😌 Screenshot lo aur kabhi bhi redeem karo." onReplay={mode === 'mission' ? undefined : () => { setI(0); setShown([]); }}>
        <View style={{ alignSelf: 'stretch', gap: 6 }}>{cards.map((c, k) => <Txt key={k} variant="small">{c.emoji} {c.reveal}</Txt>)}</View>
      </ResultPanel>
    );
  }
  const c = cards[i];
  const isShown = shown.includes(i);
  return (
    <View style={{ gap: 16, alignItems: 'center' }}>
      <Txt variant="label">Card {i + 1} of {cards.length}</Txt>
      <Animated.View key={i} entering={FadeInRight.springify().damping(16)}>
        <ScratchSurface width={w} height={h} palette={i % 2 ? 'rose' : 'silver'} onRevealed={() => setShown(s => [...s, i])} testID="scratch-surface">
          <LinearGradient colors={['#FFF8F1', '#FBD3E0']} style={[StyleSheet.absoluteFill, s.prize]}>
            <Txt style={{ fontSize: 44 }}>{c.emoji}</Txt>
            <Txt variant="h2" center>{c.reveal}</Txt>
          </LinearGradient>
        </ScratchSurface>
      </Animated.View>
      {isShown ? (
        <Animated.View entering={FadeIn} style={{ alignSelf: 'stretch' }}>
          <Button label={i + 1 < cards.length ? 'Next card' : 'Finish'} icon="→" onPress={() => setI(i + 1)} testID="next" />
        </Animated.View>
      ) : (
        <Txt variant="small" center>Use your finger to scratch the card 👆</Txt>
      )}
    </View>
  );
}

const s = StyleSheet.create({ prize: { alignItems: 'center', justifyContent: 'center', padding: 18, gap: 8, borderWidth: 2, borderColor: colors.roseGoldLight, borderRadius: 18 } });
