import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { GlassCard, Photo, PressableScale, Txt } from '../../components';
import { colors, gradients, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';
import { shuffle } from '../../utils/random';
import { GameProps, ResultPanel, useOnce } from '../shared';

type Card = { id: number; face: string };

function FlipCard({ card, open, matched, size, onPress }: { card: Card; open: boolean; matched: boolean; size: number; onPress: () => void }) {
  const r = useSharedValue(0);
  useEffect(() => { r.value = withTiming(open || matched ? 180 : 0, { duration: 320 }); }, [open, matched]);
  const pop = useSharedValue(1);
  useEffect(() => { if (matched) pop.value = withSpring(1.08, { damping: 4 }, () => (pop.value = withSpring(1))); }, [matched]);
  const back = useAnimatedStyle(() => ({ opacity: r.value < 90 ? 1 : 0, transform: [{ perspective: 600 }, { rotateY: `${r.value}deg` }, { scale: pop.value }] }));
  const front = useAnimatedStyle(() => ({ opacity: r.value >= 90 ? 1 : 0, transform: [{ perspective: 600 }, { rotateY: `${r.value - 180}deg` }, { scale: pop.value }] }));
  return (
    <PressableScale onPress={onPress} silent disabled={matched} style={{ width: size, height: size * 1.2 }} testID={`card-${card.id}`} accessibilityLabel={open || matched ? card.face : 'hidden card'}>
      <Animated.View style={[StyleSheet.absoluteFill, back]}>
        <LinearGradient colors={gradients.button} style={s.face}><Txt style={{ fontSize: size * 0.3, color: colors.blush }}>❤</Txt></LinearGradient>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, front]}>
        <View style={[s.face, s.front, matched && s.matched]}><Txt style={{ fontSize: size * 0.42 }}>{card.face}</Txt></View>
      </Animated.View>
    </PressableScale>
  );
}

/** Game 4 – Memory Puzzle: match the pairs to unlock a memory. */
export function MemoryPuzzle({ onFinish, mode }: GameProps) {
  const { pairs, unlockedMemory } = cfg.arcade.memoryPuzzle;
  const [round, setRound] = useState(0);
  const deck = useMemo<Card[]>(() => shuffle([...pairs, ...pairs]).map((face, id) => ({ id, face })), [round]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const busy = useRef(false);
  const { width } = useWindowDimensions();
  const cols = 4;
  const size = Math.min(84, (Math.min(width, 520) - 32 - 36 - (cols - 1) * 10) / cols);
  const done = matched.length === deck.length;
  useOnce(done, () => onFinish({ won: true, score: Math.max(1, 40 - moves), max: 40 }));

  const flip = (c: Card) => {
    if (busy.current || open.includes(c.id) || matched.includes(c.id)) return;
    haptic.tap();
    const next = [...open, c.id];
    setOpen(next);
    if (next.length === 2) {
      setMoves(m => m + 1);
      const [a, b] = next.map(id => deck[id]);
      if (a.face === b.face) {
        haptic.success();
        setMatched(m => [...m, a.id, b.id]);
        setOpen([]);
      } else {
        busy.current = true;
        setTimeout(() => { setOpen([]); busy.current = false; }, 750);
      }
    }
  };
  const restart = () => { setRound(r => r + 1); setOpen([]); setMatched([]); setMoves(0); };

  if (done) {
    return (
      <ResultPanel emoji="🧩" title="All pairs matched!" score={`${moves} moves`} text={unlockedMemory.text} onReplay={mode === 'mission' ? undefined : restart}>
        <Txt variant="label">{unlockedMemory.title}</Txt>
        <View style={s.polaroid}><Photo src={unlockedMemory.photo} emoji="☕" width={200} height={200} radius={4} /></View>
      </ResultPanel>
    );
  }
  return (
    <View style={{ gap: 14 }}>
      <GlassCard style={s.hud}>
        <Txt variant="title">🃏 Pairs {matched.length / 2}/{pairs.length}</Txt>
        <Txt variant="title">Moves {moves}</Txt>
      </GlassCard>
      <View style={[s.grid, { width: size * cols + (cols - 1) * 10 }]}>
        {deck.map(c => <FlipCard key={`${round}-${c.id}`} card={c} size={size} open={open.includes(c.id)} matched={matched.includes(c.id)} onPress={() => flip(c)} />)}
      </View>
      <Txt variant="small" center>Match all pairs to unlock a special memory 💞</Txt>
    </View>
  );
}

const s = StyleSheet.create({
  hud: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignSelf: 'center' },
  face: { flex: 1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden' },
  front: { backgroundColor: colors.ivory, borderWidth: 2, borderColor: colors.roseGoldLight },
  matched: { backgroundColor: '#FFF0F5', borderColor: colors.hotPink },
  polaroid: { backgroundColor: '#fff', padding: 10, paddingBottom: 16, borderRadius: 4, transform: [{ rotate: '-2deg' }], shadowColor: colors.burgundy, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
});
