import React, { useState } from 'react';
import { StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInRight, ZoomIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { birthdayConfig as cfg } from '../../../config/birthdayConfig';
import { Button, GlassCard, HoldButton, Photo, PressableScale, Txt } from '../../../components';
import { ScratchSurface } from '../../../games/scratch-card/ScratchSurface';
import { Wheel } from '../../../games/love-wheel/Wheel';
import { useGame } from '../../../hooks/useGame';
import { colors, fonts, gradients, radius } from '../../../utils/theme';
import { haptic } from '../../../utils/haptics';
import type { ActivityProps } from './types';

// ───────────────────────── Mission 13: visit every museum room ─────────────────────────
export function MuseumActivity({ onComplete }: ActivityProps) {
  const { state } = useGame();
  const router = useRouter();
  const visited = cfg.museum.filter(r => state.museumVisited.includes(r.id)).length;
  const all = visited >= cfg.museum.length;
  return (
    <View style={{ gap: 10 }}>
      <Txt center color={colors.textSoft}>Visit all {cfg.museum.length} rooms of our Love Museum. Come back here when you're done.</Txt>
      {cfg.museum.map(r => {
        const seen = state.museumVisited.includes(r.id);
        return (
          <PressableScale key={r.id} onPress={() => router.push(`/museum/${r.id}`)} testID={`room-${r.id}`}>
            <LinearGradient colors={r.colors} style={s.room}>
              <Txt style={{ fontSize: 28 }}>{r.emoji}</Txt>
              <View style={{ flex: 1 }}><Txt variant="title">{r.title}</Txt><Txt variant="caption">{r.tagline}</Txt></View>
              <Txt style={{ fontSize: 20 }}>{seen ? '✅' : '›'}</Txt>
            </LinearGradient>
          </PressableScale>
        );
      })}
      <Txt variant="title" center>{visited}/{cfg.museum.length} rooms visited</Txt>
      <Button label={all ? 'Complete mission' : 'Visit every room to complete'} icon="🏛️" disabled={!all} onPress={onComplete} testID="complete" />
    </View>
  );
}

// ───────────────────────── Mission 16: scratch to discover a hidden photo ─────────────────────────
export function HiddenPhotoActivity({ mission, onComplete }: ActivityProps) {
  const p = cfg.secretPhotos[(mission.activity as { photoId: string }).photoId];
  const [shown, setShown] = useState(false);
  const { width } = useWindowDimensions();
  const w = Math.min(width - 32, 400);
  return (
    <View style={{ gap: 14, alignItems: 'center' }}>
      <Txt center color={colors.textSoft}>Something is hiding under this card… scratch it away 👆</Txt>
      <ScratchSurface width={w} height={w} palette="rose" label="Scratch to reveal 📸" onRevealed={() => setShown(true)} testID="scratch-surface">
        <Photo src={p.photo} emoji={p.emoji} width={w} height={w} radius={18} />
      </ScratchSurface>
      {shown && (
        <Animated.View entering={FadeInDown} style={{ alignSelf: 'stretch', gap: 10 }}>
          <Txt variant="italic" center>{p.note}</Txt>
          <Button label="Complete mission" icon="🖼️" onPress={onComplete} testID="complete" />
        </Animated.View>
      )}
    </View>
  );
}

// ───────────────────────── Mission 18: build our dream date ─────────────────────────
export function DreamDateActivity({ onComplete }: ActivityProps) {
  const steps = cfg.dreamDate;
  const { setDreamDate } = useGame();
  const [choices, setChoices] = useState<string[]>([]);
  const i = choices.length;
  const done = i >= steps.length;
  const choose = (o: string) => { haptic.medium(); setChoices(c => [...c, o]); };
  if (done) {
    return (
      <Animated.View entering={ZoomIn.springify().damping(14)} style={{ gap: 14 }}>
        <LinearGradient colors={gradients.blush} style={s.ticket}>
          <Txt variant="label" center>✦ Official Dream Date ✦</Txt>
          <Txt variant="script" center style={{ fontSize: 30 }}>{cfg.herName} & {cfg.myName}</Txt>
          {steps.map((st, k) => (
            <View key={k} style={s.ticketRow}><Txt variant="caption">{st.step}</Txt><Txt variant="title">{choices[k]}</Txt></View>
          ))}
          <Txt variant="caption" center>Valid: whenever you say "chalo" 💞</Txt>
        </LinearGradient>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="ghost" label="Redo" icon="↺" onPress={() => setChoices([])} style={{ flex: 1 }} />
          <Button label="Book it!" icon="🥂" onPress={() => { setDreamDate(choices); onComplete(); }} style={{ flex: 2 }} testID="complete" />
        </View>
      </Animated.View>
    );
  }
  const st = steps[i];
  return (
    <View style={{ gap: 14 }}>
      <View style={s.stepDots}>{steps.map((_, k) => <View key={k} style={[s.stepDot, k < i && { backgroundColor: colors.roseGold }, k === i && { backgroundColor: colors.burgundy, width: 22 }]} />)}</View>
      <Animated.View key={i} entering={FadeInRight.springify().damping(16)} style={{ gap: 10 }}>
        <Txt variant="h1" center>{st.step}</Txt>
        <View style={s.grid2}>
          {st.options.map((o, k) => {
            const [emoji, ...rest] = o.split(' ');
            return (
              <PressableScale key={o} onPress={() => choose(o)} style={{ width: '48%' }} testID={`choice-${k}`}>
                <GlassCard strong style={{ alignItems: 'center', gap: 6, minHeight: 116, justifyContent: 'center' }}>
                  <Txt style={{ fontSize: 34 }}>{emoji}</Txt>
                  <Txt variant="title" center>{rest.join(' ')}</Txt>
                </GlassCard>
              </PressableScale>
            );
          })}
        </View>
      </Animated.View>
      {i > 0 && <Button variant="ghost" small label="Back" icon="‹" onPress={() => setChoices(c => c.slice(0, -1))} />}
    </View>
  );
}

// ───────────────────────── Mission 19: our future bucket list ─────────────────────────
export function BucketPickActivity({ onComplete }: ActivityProps) {
  const { state, addBucket, setBucketTop } = useGame();
  const [text, setText] = useState('');
  const [added, setAdded] = useState<string | null>(null);
  const [top, setTop] = useState<string[]>([]);
  const list = (state.bucket ?? []).filter(b => !b.done);
  const add = () => {
    const t = text.trim();
    if (!t) return;
    addBucket(t);
    haptic.success();
    setAdded(t);
    setText('');
  };
  const toggle = (id: string) => {
    haptic.tap();
    setTop(t => (t.includes(id) ? t.filter(x => x !== id) : t.length >= 3 ? t : [...t, id]));
  };
  return (
    <View style={{ gap: 14 }}>
      <GlassCard strong style={{ gap: 10 }}>
        <Txt variant="label">Step 1 · Add your own dream</Txt>
        {added ? (
          <Animated.View entering={ZoomIn}><Txt variant="title">✨ "{added}" added to our list!</Txt></Animated.View>
        ) : (
          <>
            <TextInput value={text} onChangeText={setText} placeholder="e.g. See the northern lights together" placeholderTextColor={colors.textFaint} style={s.input} maxLength={120} onSubmitEditing={add} testID="bucket-input" />
            <Button label="Add to our list" icon="➕" onPress={add} disabled={!text.trim()} testID="bucket-add" />
          </>
        )}
      </GlassCard>
      <GlassCard style={{ gap: 10, opacity: added ? 1 : 0.5 }} pointerEvents={added ? 'auto' : 'none'}>
        <Txt variant="label">Step 2 · Pick our top 3 ({top.length}/3)</Txt>
        <View style={s.chips}>
          {list.map((b, k) => {
            const sel = top.includes(b.id);
            return (
              <PressableScale key={b.id} silent onPress={() => toggle(b.id)} style={[s.chip, sel && s.chipOn]} testID={`top-${k}`}>
                <Txt variant="small" color={sel ? colors.cream : colors.burgundy}>{sel ? `${top.indexOf(b.id) + 1}. ` : ''}{b.text}</Txt>
              </PressableScale>
            );
          })}
        </View>
      </GlassCard>
      <Button label="Seal our bucket list" icon="📝" disabled={!added || top.length < 3} onPress={() => { setBucketTop(top); onComplete(); }} testID="complete" />
    </View>
  );
}

// ───────────────────────── Mission 20: choose our next adventure ─────────────────────────
export function AdventureWheelActivity({ onComplete }: ActivityProps) {
  const { setAdventure } = useGame();
  const [res, setRes] = useState<number | null>(null);
  const [spins, setSpins] = useState(0);
  const { width } = useWindowDimensions();
  const a = res !== null ? cfg.adventures[res] : null;
  return (
    <View style={{ gap: 14 }}>
      <Wheel segments={cfg.adventures} size={Math.min(width - 60, 320)} spinLabel={spins ? 'Spin again (1 re-spin is allowed 😜)' : 'Spin for our adventure'} disabled={spins >= 2}
        onResult={i => { setRes(i); setSpins(n => n + 1); }} />
      {a && (
        <Animated.View key={spins} entering={ZoomIn.springify()} style={{ gap: 10 }}>
          <GlassCard strong style={{ alignItems: 'center', gap: 4 }}>
            <Txt variant="label">Our next adventure</Txt>
            <Txt variant="h1" center testID="adventure-result">{a}</Txt>
          </GlassCard>
          <Button label="Lock it in!" icon="🧳" onPress={() => { setAdventure(a); onComplete(); }} testID="complete" />
        </Animated.View>
      )}
    </View>
  );
}

// ───────────────────────── Mission 22: the golden ticket scratch ─────────────────────────
export function GoldenScratchActivity({ onComplete }: ActivityProps) {
  const [shown, setShown] = useState(false);
  const { width } = useWindowDimensions();
  const w = Math.min(width - 32, 400), h = w * 0.6;
  return (
    <View style={{ gap: 14, alignItems: 'center' }}>
      <Txt center color={colors.textSoft}>A golden card. Rumour says it hides a key… 🗝️</Txt>
      <ScratchSurface width={w} height={h} palette="gold" label="Scratch the gold ✨" onRevealed={() => setShown(true)} testID="scratch-surface">
        <LinearGradient colors={['#4A0D22', '#6D1230']} style={[StyleSheet.absoluteFill, s.golden]}>
          <Txt style={{ fontSize: 46 }}>🗝️</Txt>
          <Txt variant="h1" color={colors.goldBright} center>THE GOLDEN KEY</Txt>
          <Txt variant="small" color={colors.blush} center>Opens one very special ticket in the Gift Shop</Txt>
        </LinearGradient>
      </ScratchSurface>
      {shown && <Animated.View entering={FadeIn} style={{ alignSelf: 'stretch' }}><Button variant="gold" label="Take the key" icon="🗝️" onPress={onComplete} testID="complete" /></Animated.View>}
    </View>
  );
}

// ───────────────────────── Mission 23: the final birthday mission ─────────────────────────
export function FinaleActivity({ onComplete }: ActivityProps) {
  const [lit, setLit] = useState<number[]>([]);
  const [wished, setWished] = useState(false);
  const all = lit.length >= 30;
  const light = (i: number) => { if (lit.includes(i)) return; haptic.light(); setLit(l => [...l, i]); };
  return (
    <View style={{ gap: 16, alignItems: 'center' }}>
      <Txt variant="h2" center>{all ? 'Now close your eyes and make a wish…' : 'Light all 30 candles'}</Txt>
      <View style={s.candles}>
        {Array.from({ length: 30 }, (_, i) => (
          <PressableScale key={i} silent onPress={() => light(i)} style={s.candle} testID={`candle-${i}`}>
            <Txt style={{ fontSize: 18, opacity: lit.includes(i) ? 1 : 0.25 }}>{lit.includes(i) ? '🔥' : '•'}</Txt>
            <View style={[s.stick, { backgroundColor: i % 3 === 0 ? colors.lilac : i % 3 === 1 ? colors.pink : colors.roseGoldLight }]} />
            <Txt style={{ fontSize: 18, opacity: lit.includes(i) ? 1 : 0.25 }}>{i+1}</Txt>
          </PressableScale>
        ))}
      </View>
      <View style={s.cake}><Txt variant="title" color={colors.cream}>🎂 Happy Birthday {cfg.herName} 🎂</Txt></View>
      <Txt variant="title">{lit.length}/30 candles</Txt>
      {all && !wished && (
        <Animated.View entering={FadeIn} style={{ alignSelf: 'stretch' }}>
          <HoldButton gold ms={2500} label="Hold & make a wish 🌠" doneLabel="Wish sent to the stars ✨" onComplete={() => { setWished(true); setTimeout(onComplete, 900); }} testID="hold" />
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  room: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.lg, padding: 14, borderWidth: 1.5, borderColor: colors.glassBorder },
  ticket: { borderRadius: radius.lg, padding: 20, gap: 10, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.roseGold },
  ticketRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(183,110,121,0.25)', paddingBottom: 6 },
  stepDots: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(109,18,48,0.18)' },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  input: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.roseGoldLight, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.text, fontFamily: fonts.semi },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: colors.roseGoldLight },
  chipOn: { backgroundColor: colors.burgundy, borderColor: colors.burgundy },
  golden: { alignItems: 'center', justifyContent: 'center', gap: 6, padding: 16 },
  candles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4, maxWidth: 330 },
  candle: { width: 26, alignItems: 'center' },
  stick: { width: 7, height: 26, borderRadius: 3 },
  cake: { backgroundColor: colors.burgundy, borderRadius: radius.lg, paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: 6, borderBottomColor: colors.roseGold },
});
