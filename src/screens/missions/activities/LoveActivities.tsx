import React, { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../../config/birthdayConfig';
import { Button, GlassCard, HoldButton, PressableScale, Txt, Typewriter } from '../../../components';
import { useShake } from '../../../games/shared';
import { useGame } from '../../../hooks/useGame';
import { colors, fonts, gradients, radius } from '../../../utils/theme';
import { haptic } from '../../../utils/haptics';
import { normalise, pick } from '../../../utils/random';
import type { ActivityProps } from './types';

// ───────────────────────── Mission 5: riddles ─────────────────────────
export function RiddleActivity({ onComplete }: ActivityProps) {
  const rs = cfg.riddles;
  const [i, setI] = useState(0);
  const [val, setVal] = useState('');
  const [hint, setHint] = useState(false);
  const [msg, setMsg] = useState('');
  const [solved, setSolved] = useState(false);
  const { style, shake } = useShake();
  const r = rs[i];
  const check = () => {
    const v = normalise(val);
    if (!v) return;
    if (r.answers.some(a => normalise(a) === v || (v.length > 3 && v.includes(normalise(a))))) {
      haptic.success(); setSolved(true); setMsg('');
    } else {
      haptic.error(); shake(); setMsg(pick(['Nahi nahi 🙈 Phir socho!', 'Close? Shayad nahi 😜', 'Hint le lo, koi judge nahi karega 😌']));
    }
  };
  const next = () => {
    if (i + 1 >= rs.length) { onComplete(); return; }
    setI(i + 1); setVal(''); setHint(false); setSolved(false);
  };
  return (
    <View style={{ gap: 14 }}>
      <Txt variant="label" center>Riddle {i + 1} of {rs.length}</Txt>
      <Animated.View key={i} entering={FadeInDown.springify().damping(15)}>
        <GlassCard strong style={{ gap: 10, alignItems: 'center' }}>
          <Txt style={{ fontSize: 44 }}>{solved ? '🎉' : '🤔'}</Txt>
          <Txt variant="italic" center>{r.q}</Txt>
          {hint && !solved ? <Txt variant="small" center>💡 {r.hint}</Txt> : null}
        </GlassCard>
      </Animated.View>
      {solved ? (
        <Animated.View entering={ZoomIn} style={{ gap: 10 }}>
          <Txt variant="h2" center color={colors.success}>Sahi jawab! "{r.answers[0]}" 💞</Txt>
          <Button label={i + 1 < rs.length ? 'Next riddle' : 'Complete mission'} icon="→" onPress={next} testID="next" />
        </Animated.View>
      ) : (
        <Animated.View style={[{ gap: 10 }, style]}>
          <TextInput value={val} onChangeText={setVal} placeholder="Your answer…" placeholderTextColor={colors.textFaint} style={s.input} onSubmitEditing={check} returnKeyType="done" autoCapitalize="none" testID="riddle-input" />
          {msg ? <Txt variant="small" center color={colors.danger}>{msg}</Txt> : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button variant="ghost" label="Hint" icon="💡" onPress={() => setHint(true)} style={{ flex: 1 }} disabled={hint} testID="hint" />
            <Button label="Check" icon="✓" onPress={check} style={{ flex: 2 }} testID="check" />
          </View>
        </Animated.View>
      )}
    </View>
  );
}

// ───────────────────────── Mission 8: find 5 hidden hearts ─────────────────────────
function HideSpot({ obj, lifted, heart, onPress, size, index }: { obj: string; lifted: boolean; heart: boolean; onPress: () => void; size: number; index: number }) {
  const y = useSharedValue(0);
  useEffect(() => { y.value = withSpring(lifted ? -size * 0.45 : 0, { damping: 10 }); }, [lifted]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { rotate: `${y.value / 4}deg` }] }));
  return (
    <PressableScale silent onPress={onPress} style={[s.spot, { width: size, height: size }]} testID={`spot-${index}`}>
      {lifted && heart ? <Animated.Text entering={ZoomIn.springify()} style={{ position: 'absolute', bottom: 6, fontSize: size * 0.38 }}>❤️</Animated.Text> : null}
      {lifted && !heart ? <Animated.Text entering={FadeIn} style={{ position: 'absolute', bottom: 8, fontSize: size * 0.22, opacity: 0.5 }}>💨</Animated.Text> : null}
      <Animated.Text style={[{ fontSize: size * 0.46 }, st]}>{obj}</Animated.Text>
    </PressableScale>
  );
}
export function HiddenHeartsActivity({ onComplete }: ActivityProps) {
  const { objects, heartsUnder, misses } = cfg.hiddenHearts;
  const [lifted, setLifted] = useState<number[]>([]);
  const [msg, setMsg] = useState('Har cheez ke neeche dekho… 👀');
  const { width } = useWindowDimensions();
  const size = (Math.min(width, 520) - 32 - 36 - 30) / 4;
  const found = lifted.filter(i => heartsUnder.includes(i)).length;
  const done = found >= heartsUnder.length;
  const lift = (i: number) => {
    if (lifted.includes(i) || done) return;
    const heart = heartsUnder.includes(i);
    setLifted(l => [...l, i]);
    if (heart) { haptic.success(); setMsg(found + 1 >= heartsUnder.length ? 'Saare dil mil gaye! 🎉' : `Dil mila! ${found + 1}/${heartsUnder.length} 💗`); }
    else { haptic.tap(); setMsg(pick(misses)); }
  };
  return (
    <View style={{ gap: 14 }}>
      <GlassCard style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt variant="title" testID="hearts-found">❤️ {found}/{heartsUnder.length}</Txt>
        <Txt variant="small">Lifted {lifted.length}/{objects.length}</Txt>
      </GlassCard>
      <Txt variant="italic" center>{msg}</Txt>
      <LinearGradient colors={['#FFF4EA', '#F8E1E7']} style={s.room}>
        {objects.map((o, i) => <HideSpot key={i} index={i} obj={o} size={size} lifted={lifted.includes(i)} heart={heartsUnder.includes(i)} onPress={() => lift(i)} />)}
      </LinearGradient>
      {done && <Animated.View entering={FadeIn}><Button label="Complete mission" icon="🎉" onPress={onComplete} testID="complete" /></Animated.View>}
    </View>
  );
}

// ───────────────────────── Mission 9: sealed love letter ─────────────────────────
export function SealedLetterActivity({ mission, onComplete }: ActivityProps) {
  const letter = cfg.secretLetters[(mission.activity as { letterId: string }).letterId];
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const flap = useSharedValue(0);
  const seal = useSharedValue(1);
  useEffect(() => { if (!open) seal.value = withRepeat(withSequence(withTiming(1.08, { duration: 700 }), withTiming(1, { duration: 700 })), -1); }, []);
  const flapSt = useAnimatedStyle(() => ({ transform: [{ perspective: 600 }, { rotateX: `${flap.value * 180}deg` }], opacity: 1 - flap.value * 0.6 }));
  const sealSt = useAnimatedStyle(() => ({ transform: [{ scale: seal.value }], opacity: open ? 0 : 1 }));
  const breakSeal = () => { seal.value = withTiming(0, { duration: 300 }); flap.value = withTiming(1, { duration: 700 }); setTimeout(() => setOpen(true), 650); };
  if (open) {
    return (
      <Animated.View entering={FadeInDown.springify().damping(16)} style={{ gap: 14 }}>
        <View style={s.paper}>
          <Txt variant="h2" color={colors.roseGold} center>{letter.title}</Txt>
          <Typewriter text={letter.body} style={s.letterText} onDone={() => setRead(true)} />
        </View>
        {read && <Animated.View entering={FadeIn}><Button label="Keep it close to my heart" icon="💌" onPress={onComplete} testID="complete" /></Animated.View>}
      </Animated.View>
    );
  }
  return (
    <View style={{ gap: 20, alignItems: 'center' }}>
      <View style={s.envelope}>
        <Animated.View style={[s.flap, flapSt]} />
        <Txt variant="script" style={{ marginTop: 70, fontSize: 30 }}>For {cfg.herName}</Txt>
        <Animated.View style={[s.seal, sealSt]}><Txt style={{ fontSize: 26 }}>❤️</Txt></Animated.View>
      </View>
      <Txt center color={colors.textSoft}>This letter is sealed with love. Hold the button to break the seal.</Txt>
      <View style={{ alignSelf: 'stretch' }}><HoldButton label="Hold to break the seal 💗" doneLabel="Seal broken 💌" onComplete={breakSeal} testID="hold" /></View>
    </View>
  );
}

// ───────────────────────── Mission 11: 5 reasons from the jar ─────────────────────────
export function ReasonsActivity({ mission, onComplete }: ActivityProps) {
  const need = (mission.activity as { count: number }).count;
  const { draw } = useGame();
  const [got, setGot] = useState<number[]>([]);
  const jar = useSharedValue(0);
  const st = useAnimatedStyle(() => ({ transform: [{ rotate: `${jar.value}deg` }] }));
  const take = () => {
    if (got.length >= need) return;
    haptic.medium();
    jar.value = withSequence(withTiming(-8, { duration: 80 }), withTiming(8, { duration: 100 }), withSpring(0));
    setGot(g => [...g, draw('reasons', cfg.reasons.length)]);
  };
  return (
    <View style={{ gap: 14, alignItems: 'center' }}>
      <PressableScale onPress={take} silent testID="jar" disabled={got.length >= need}>
        <Animated.View style={[s.jar, st]}>
          <View style={s.lid} />
          <Txt style={{ fontSize: 34 }}>💗💕💖{'\n'}💞💓💗</Txt>
        </Animated.View>
      </PressableScale>
      <Txt variant="title">{got.length}/{need} reasons</Txt>
      <View style={{ alignSelf: 'stretch', gap: 8 }}>
        {got.map((r, k) => (
          <Animated.View key={k} entering={FadeInDown.springify()}>
            <GlassCard style={{ paddingVertical: 12 }}><Txt variant="italic">#{r + 1} · {cfg.reasons[r]}</Txt></GlassCard>
          </Animated.View>
        ))}
      </View>
      {got.length >= need ? <Button label="Complete mission" icon="💗" onPress={onComplete} style={{ alignSelf: 'stretch' }} testID="complete" /> : <Txt variant="small">Tap the jar to pull out a reason</Txt>}
    </View>
  );
}

// ───────────────────────── Mission 15: guess my favourite memory ─────────────────────────
export function FavouriteMemoryActivity({ onComplete }: ActivityProps) {
  const f = cfg.favouriteMemory;
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const [msg, setMsg] = useState('');
  const { style, shake } = useShake();
  const choose = (k: number) => {
    if (right || wrong.includes(k)) return;
    if (k === f.answer) { haptic.success(); setRight(true); }
    else { haptic.error(); shake(); setWrong(w => [...w, k]); setMsg(f.wrong[wrong.length % f.wrong.length]); }
  };
  return (
    <View style={{ gap: 14 }}>
      <Txt variant="h2" center>{f.question}</Txt>
      <Animated.View style={[s.grid2, style]}>
        {f.options.map((o, k) => (
          <PressableScale key={k} onPress={() => choose(k)} style={{ width: '48%' }} testID={`memory-${k}`}>
            <LinearGradient colors={right && k === f.answer ? gradients.gold : ['#FFFFFF', '#FBE3EC']} style={[s.memCard, wrong.includes(k) && { opacity: 0.4 }]}>
              <Txt style={{ fontSize: 40 }}>{o.emoji}</Txt>
              <Txt variant="title" center>{o.title}</Txt>
              {wrong.includes(k) ? <Txt variant="caption">not this one</Txt> : null}
            </LinearGradient>
          </PressableScale>
        ))}
      </Animated.View>
      {msg && !right ? <Txt variant="italic" center color={colors.roseGold}>{msg}</Txt> : null}
      {right && (
        <Animated.View entering={ZoomIn.springify()} style={{ gap: 10 }}>
          <GlassCard strong><Txt variant="label">You got it! 🌟</Txt><Txt variant="italic">{f.reveal}</Txt></GlassCard>
          <Button label="Complete mission" icon="🌟" onPress={onComplete} testID="complete" />
        </Animated.View>
      )}
    </View>
  );
}

// ───────────────────────── Mission 14: relationship timeline ─────────────────────────
export function TimelineActivity({ onComplete }: ActivityProps) {
  const { state, markTimeline } = useGame();
  const items = cfg.timeline;
  const opened = state.timelineSeen.filter(i => i < items.length);
  const nextIdx = items.findIndex((_, i) => !opened.includes(i));
  const all = nextIdx === -1;
  return (
    <View style={{ gap: 0 }}>
      <Txt variant="small" center style={{ marginBottom: 12 }}>Tap each chapter in order to unlock our story ✨</Txt>
      {items.map((it, i) => {
        const isOpen = opened.includes(i);
        const isNext = i === nextIdx;
        return (
          <View key={i} style={s.tlRow}>
            <View style={s.tlRail}>
              <View style={[s.tlLine, i === 0 && { top: 22 }, i === items.length - 1 && { bottom: '60%' }]} />
              <View style={[s.tlDot, isOpen && s.tlDotOn, isNext && s.tlDotNext]}><Txt style={{ fontSize: 16 }}>{isOpen ? it.emoji : isNext ? '✨' : '🔒'}</Txt></View>
            </View>
            <PressableScale disabled={!isNext && !isOpen} onPress={() => { if (isNext) { haptic.success(); markTimeline(i); } }} style={{ flex: 1, paddingBottom: 12 }} testID={`chapter-${i}`}>
              <GlassCard strong={isOpen} style={[{ paddingVertical: 12 }, !isOpen && !isNext && { opacity: 0.55 }]}>
                <Txt variant="label">{it.date}</Txt>
                {isOpen ? (
                  <Animated.View entering={FadeIn}>
                    <Txt variant="title">{it.title}</Txt>
                    <Txt variant="small" color={colors.text}>{it.text}</Txt>
                  </Animated.View>
                ) : <Txt variant="title" color={colors.textFaint}>{isNext ? 'Tap to open this chapter' : 'Locked chapter'}</Txt>}
              </GlassCard>
            </PressableScale>
          </View>
        );
      })}
      {all && <Animated.View entering={FadeIn}><Button label="Complete mission" icon="🛤️" onPress={onComplete} testID="complete" /></Animated.View>}
    </View>
  );
}

const s = StyleSheet.create({
  input: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.roseGoldLight, paddingHorizontal: 16, paddingVertical: 14, fontSize: 17, color: colors.text, fontFamily: fonts.semi },
  room: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 14, borderRadius: radius.lg, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.glassBorder },
  spot: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: radius.md },
  envelope: { width: 290, height: 190, backgroundColor: '#FDEFF2', borderRadius: 10, borderWidth: 2, borderColor: colors.roseGoldLight, alignItems: 'center', overflow: 'visible' },
  flap: { position: 'absolute', top: 0, width: 0, height: 0, borderLeftWidth: 145, borderRightWidth: 145, borderTopWidth: 100, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#F7C6D4', transformOrigin: 'top' },
  seal: { position: 'absolute', top: 72, width: 52, height: 52, borderRadius: 26, backgroundColor: colors.burgundy, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#8E1B42' },
  paper: { backgroundColor: colors.ivory, borderRadius: 16, padding: 20, gap: 12, borderLeftWidth: 4, borderLeftColor: colors.roseGold },
  letterText: { fontFamily: fonts.displayItalic, fontSize: 16, lineHeight: 26, color: colors.burgundy },
  jar: { width: 150, height: 170, borderRadius: 40, borderTopLeftRadius: 26, borderTopRightRadius: 26, backgroundColor: 'rgba(255,255,255,0.55)', borderWidth: 3, borderColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center' },
  lid: { position: 'absolute', top: -14, width: 110, height: 22, borderRadius: 8, backgroundColor: colors.roseGold },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  memCard: { borderRadius: radius.lg, padding: 14, alignItems: 'center', gap: 6, minHeight: 140, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.glassBorder },
  tlRow: { flexDirection: 'row', gap: 10 },
  tlRail: { width: 40, alignItems: 'center' },
  tlLine: { position: 'absolute', top: 0, bottom: 0, width: 3, backgroundColor: colors.roseGoldLight },
  tlDot: { marginTop: 10, width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3E6EA', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  tlDotOn: { backgroundColor: colors.pink },
  tlDotNext: { backgroundColor: colors.goldBright },
});
