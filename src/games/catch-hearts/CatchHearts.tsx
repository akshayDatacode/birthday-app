import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeOut, ZoomIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, GlassCard, ProgressBar, Txt } from '../../components';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';
import { GameProps, ResultPanel, useOnce } from '../shared';

type Kind = 'heart' | 'sparkle' | 'broken';
type Falling = { id: number; x: number; dur: number; kind: Kind; t0: number };
const KINDS: Record<Kind, { e: string; pts: number }> = { heart: { e: '💗', pts: 1 }, sparkle: { e: '💖', pts: 2 }, broken: { e: '💔', pts: -1 } };
const SIZE = 54;

/** Where a heart is right now (same linear motion as its animation). */
const heartY = (h: Falling, height: number, now: number) => -SIZE + (height + SIZE) * Math.min(1, (now - h.t0) / h.dur);

function FallingHeart({ h, height, onMiss }: { h: Falling; height: number; onMiss: (id: number) => void }) {
  const y = useSharedValue(-SIZE);
  useEffect(() => {
    y.value = withTiming(height, { duration: h.dur, easing: Easing.linear });
    const t = setTimeout(() => onMiss(h.id), h.dur + 30);
    return () => clearTimeout(t);
  }, []);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[s.falling, { left: h.x }, st]} exiting={FadeOut.duration(150)}>
      <View testID={`heart-${h.kind}`} style={[s.hit, { pointerEvents: 'none' }]}>
        <Txt style={{ fontSize: h.kind === 'sparkle' ? 44 : 40, pointerEvents: 'none' }}>{KINDS[h.kind].e}</Txt>
      </View>
    </Animated.View>
  );
}

/** Game 1 – Catch My Love: catch falling hearts with your finger in 30 seconds. */
export function CatchHearts({ onFinish, mode }: GameProps) {
  const { target, seconds, win, lose } = cfg.arcade.catchHearts;
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro');
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(seconds);
  const [hearts, setHearts] = useState<Falling[]>([]);
  const [pops, setPops] = useState<{ id: number; x: number; t: string }[]>([]);
  const [area, setArea] = useState({ w: 320, h: 420 });
  const nextId = useRef(0);
  const scoreRef = useRef(0);
  const leftRef = useRef(seconds);
  const caught = useRef(new Set<number>());
  leftRef.current = left;

  const start = () => { scoreRef.current = 0; caught.current.clear(); setScore(0); setLeft(seconds); setHearts([]); setPhase('play'); };

  // countdown
  useEffect(() => {
    if (phase !== 'play') return;
    const t = setInterval(() => setLeft(l => l - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => { if (phase === 'play' && left <= 0) { setPhase('done'); setHearts([]); } }, [left, phase]);

  // spawner: speeds up as time runs out
  useEffect(() => {
    if (phase !== 'play') return;
    let alive = true;
    const spawn = () => {
      if (!alive) return;
      const r = Math.random();
      const kind: Kind = r < 0.12 ? 'broken' : r < 0.22 ? 'sparkle' : 'heart';
      const progress = Math.min(1, 1 - leftRef.current / seconds);
      const dur = 3600 - progress * 1300 + Math.random() * 600;
      setHearts(hs => [...hs, { id: nextId.current++, x: Math.random() * Math.max(10, area.w - SIZE), dur, kind, t0: Date.now() }]);
      setTimeout(spawn, 520 - progress * 160);
    };
    spawn();
    return () => { alive = false; };
  }, [phase, area.w]);

  const onCatch = useCallback((h: Falling) => {
    if (caught.current.has(h.id)) return; // a heart can only be caught once
    caught.current.add(h.id);
    const pts = KINDS[h.kind].pts;
    scoreRef.current = Math.max(0, scoreRef.current + pts);
    setScore(scoreRef.current);
    if (pts > 0) haptic.light(); else haptic.warning();
    setHearts(hs => hs.filter(x => x.id !== h.id));
    setPops(p => [...p, { id: h.id, x: h.x, t: pts > 0 ? `+${pts}` : '−1' }]);
    setTimeout(() => setPops(p => p.filter(q => q.id !== h.id)), 700);
  }, []);
  // One touch layer for the whole play area: find the heart under the finger from its computed position.
  // (More reliable than a Pressable on a target that moves every frame.)
  const areaRef = useRef<React.ComponentRef<typeof View>>(null);
  const areaPage = useRef({ x: 0, y: 0 });
  // page coordinates are used (not locationX) because they don't depend on which child got touched
  const measureArea = () => areaRef.current?.measure((_x: number, _y: number, _w: number, _h: number, px: number, py: number) => { areaPage.current = { x: px, y: py }; });
  useEffect(() => { if (phase === 'play') setTimeout(measureArea, 50); }, [phase]);
  const heartsRef = useRef<Falling[]>([]);
  heartsRef.current = hearts;
  const onTouch = (x: number, y: number) => {
    const now = Date.now(), pad = 14;
    let best: Falling | null = null, bestD = Infinity;
    for (const h of heartsRef.current) {
      const hy = heartY(h, area.h, now);
      if (x < h.x - pad || x > h.x + SIZE + pad || y < hy - pad || y > hy + SIZE + pad) continue;
      const d = Math.hypot(x - (h.x + SIZE / 2), y - (hy + SIZE / 2));
      if (d < bestD) { bestD = d; best = h; }
    }
    if (best) onCatch(best);
  };
  const onMiss = useCallback((id: number) => setHearts(hs => hs.filter(x => x.id !== id)), []);

  const won = score >= target;
  useOnce(phase === 'done', () => onFinish({ won: scoreRef.current >= target, score: scoreRef.current, max: target }));

  if (phase === 'intro') {
    return (
      <GlassCard strong style={{ alignItems: 'center', gap: 12 }}>
        <Txt style={{ fontSize: 60 }}>💗</Txt>
        <Txt variant="h1" center>Catch My Love</Txt>
        <Txt center>Hearts are falling! Tap to catch <Txt variant="bodyBold">{target}</Txt> in <Txt variant="bodyBold">{seconds} seconds</Txt>.</Txt>
        <View style={s.legend}>
          <Txt variant="small">💗 +1</Txt><Txt variant="small">💖 +2</Txt><Txt variant="small">💔 −1 (avoid!)</Txt>
        </View>
        <Button label="Start" icon="▶" onPress={start} style={{ alignSelf: 'stretch' }} testID="game-start" />
      </GlassCard>
    );
  }
  if (phase === 'done') {
    return (
      <ResultPanel emoji={won ? '💘' : '💔'} title={won ? 'You caught my heart!' : 'So close!'} score={`${score} / ${target} hearts`} text={won ? win : lose}
        onReplay={mode === 'mission' && won ? undefined : start} />
    );
  }
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <View style={s.hud}>
        <Txt variant="title" testID="catch-score">💗 {score}/{target}</Txt>
        <Txt variant="title" color={left <= 5 ? colors.danger : colors.burgundy}>⏱ {left}s</Txt>
      </View>
      <ProgressBar value={score / target} />
      <View ref={areaRef} style={s.area} testID="catch-area"
        onLayout={e => { setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height }); measureArea(); }}
        onStartShouldSetResponder={() => true} onResponderTerminationRequest={() => false}
        onResponderGrant={e => onTouch(e.nativeEvent.pageX - areaPage.current.x, e.nativeEvent.pageY - areaPage.current.y)}>
        {hearts.map(h => <FallingHeart key={h.id} h={h} height={area.h} onMiss={onMiss} />)}
        {pops.map(p => (
          <Animated.View key={'p' + p.id} entering={ZoomIn} exiting={FadeOut} pointerEvents="none" style={[s.pop, { left: p.x }]}>
            <Txt variant="title" color={p.t.startsWith('+') ? colors.hotPink : colors.textSoft}>{p.t}</Txt>
          </Animated.View>
        ))}
        {score >= target && <View pointerEvents="none" style={s.banner}><Txt variant="title" color={colors.cream}>Target reached! Keep going 💪</Txt></View>}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  legend: { flexDirection: 'row', gap: 14 },
  hud: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  area: { flex: 1, minHeight: 380, borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.35)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)', overflow: 'hidden' },
  falling: { position: 'absolute', top: 0, width: SIZE, height: SIZE },
  hit: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  pop: { position: 'absolute', top: '40%' },
  banner: { position: 'absolute', top: 10, alignSelf: 'center', backgroundColor: colors.burgundy, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
});
