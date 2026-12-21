import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity as T, StyleSheet, Animated, Easing, Dimensions, TextInput, ScrollView, StatusBar, Image, BackHandler } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { birthdayConfig } from '../../config/birthdayConfig';
import { useMusic } from '../../hooks/useMusic';
import { STORAGE_KEYS } from '../../services/storage';

// Your original 5-layer birthday journey, kept as it was. Content comes from `birthdayConfig.classic`.
const cfg = { ...birthdayConfig.classic, her: birthdayConfig.herDisplayName, me: birthdayConfig.myName, date: birthdayConfig.birthday.label, herPhoto: birthdayConfig.herPhoto };

const { width: W, height: H } = Dimensions.get('window');
const C = cfg.theme;
type P = { u: number; g: number[]; l: number[] };
// 💞 Mood = how deep the romance is right now (1 → 5). Everything glows a little more as it grows.
const Mood = createContext(1);

function MoodBg({ lvl, children, inset }: any) {
  const [base, setBase] = useState(lvl); const [top, setTop] = useState(lvl);
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (lvl === top) return;
    setTop(lvl); v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(({ finished }) => finished && setBase(lvl));
  }, [lvl]);
  return <View style={[st.root, { paddingTop: inset + 8 }]}>
    <LinearGradient colors={cfg.moods[base] as any} style={StyleSheet.absoluteFill} />
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: v }]}><LinearGradient colors={cfg.moods[top] as any} style={StyleSheet.absoluteFill} /></Animated.View>
    {children}</View>;
}
function Heartbeat({ lvl }: { lvl: number }) {
  const s = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const d = 520 - lvl * 60; // heart beats faster as love grows
    const a = Animated.loop(Animated.sequence([
      Animated.timing(s, { toValue: 1.25 + lvl * 0.03, duration: d * 0.3, useNativeDriver: true }),
      Animated.timing(s, { toValue: 1, duration: d * 0.3, useNativeDriver: true }),
      Animated.timing(s, { toValue: 1.15 + lvl * 0.03, duration: d * 0.25, useNativeDriver: true }),
      Animated.timing(s, { toValue: 1, duration: d * 1.2, useNativeDriver: true })]));
    a.start(); return () => a.stop();
  }, [lvl]);
  return <Animated.Text style={{ fontSize: 18, transform: [{ scale: s }] }}>{lvl >= 5 ? '💖' : lvl >= 3 ? '💗' : '🩷'}</Animated.Text>;
}
function Typewriter({ text, style }: any) {
  const ch = useRef(Array.from(text as string)).current; const [n, setN] = useState(0);
  useEffect(() => { if (n >= ch.length) return; const t = setTimeout(() => setN(n + 1), ch[n] === '\n' ? 260 : ch[n] === ',' || ch[n] === '.' ? 180 : 32); return () => clearTimeout(t); }, [n]);
  return <T activeOpacity={1} onPress={() => setN(ch.length)}><Text style={style}>{ch.slice(0, n).join('')}{n < ch.length ? <Text style={{ color: C.rose }}>▍</Text> : ''}</Text>
    {n < ch.length && <Text style={st.hint}>tap to read all ❤️</Text>}</T>;
}
function Photo({ src, emoji, size, round }: any) {
  const r = round ? size / 2 : 4;
  return src ? <Image source={src} style={{ width: size, height: size, borderRadius: r }} resizeMode="cover" />
    : <LinearGradient colors={[C.pink, C.lavender]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: size, height: size, borderRadius: r, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: size * 0.35 }}>{emoji || '📸'}</Text></LinearGradient>;
}
function HerPhoto() {
  const g = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.loop(Animated.sequence([Animated.timing(g, { toValue: 1, duration: 1600, useNativeDriver: true }), Animated.timing(g, { toValue: 0, duration: 1600, useNativeDriver: true })])).start(); }, []);
  return <View style={{ alignItems: 'center', justifyContent: 'center', width: 150, height: 150 }}>
    <Animated.View style={[st.halo, { opacity: g.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.9] }), transform: [{ scale: g.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.08] }) }] }]} />
    <View style={st.ring}><Photo src={cfg.herPhoto} emoji="👸" size={124} round /></View>
    <Text style={{ position: 'absolute', bottom: 2, right: 10, fontSize: 28 }}>💖</Text></View>;
}
function Memories() {
  const PW = Math.min(W * 0.68, 300), GAP = 14, S = PW + GAP;
  const x = useRef(new Animated.Value(0)).current; const [i, setI] = useState(0);
  const m = cfg.memories;
  return <View style={{ width: '100%', alignItems: 'center', gap: 6 }}>
    <Txt big script>{cfg.memoriesTitle}</Txt>
    <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={S} decelerationRate="fast" style={{ width: W - 32 }}
      contentContainerStyle={{ paddingHorizontal: (W - 32 - PW) / 2, gap: GAP, paddingVertical: 18 }} scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: true, listener: (e: any) => { const k = Math.round(e.nativeEvent.contentOffset.x / S); if (k !== i && k >= 0 && k < m.length) { setI(k); Haptics.selectionAsync().catch(() => { }); } } })}>
      {m.map((p, k) => {
        const inp = [(k - 1) * S, k * S, (k + 1) * S];
        return <Animated.View key={k} style={[st.polaroid, { width: PW, transform: [{ scale: x.interpolate({ inputRange: inp, outputRange: [0.86, 1, 0.86], extrapolate: 'clamp' }) }, { rotate: x.interpolate({ inputRange: inp, outputRange: [k % 2 ? '5deg' : '-5deg', k % 2 ? '1.5deg' : '-1.5deg', k % 2 ? '-5deg' : '5deg'], extrapolate: 'clamp' }) }] }]}>
          <View style={st.tape} />
          <Photo src={p.photo} emoji={p.emoji} size={PW - 24} />
          <Text style={st.cap}>{p.caption}</Text><Text style={st.date}>{p.date}</Text></Animated.View>;
      })}
    </Animated.ScrollView>
    <View style={{ flexDirection: 'row', gap: 6 }}>{m.map((_, k) => <View key={k} style={[st.dot, k === i && st.dotOn]} />)}</View>
    <Fade key={'n' + i}><Text style={st.note}>{m[i].note}</Text></Fade>
    {i < m.length - 1 && <Text style={st.hint}>swipe karo, aur yaadein hain →</Text>}</View>;
}

function Rain({ e, n = 14, up = true, op = 0.7 }: any) {
  const items = useRef([...Array(n)].map(() => ({ x: Math.random() * (W - 30), d: 4000 + Math.random() * 5000, v: new Animated.Value(Math.random()), s: 12 + Math.random() * 20, r: Math.random() * 360 }))).current;
  useEffect(() => { items.forEach(i => Animated.loop(Animated.timing(i.v, { toValue: 1, duration: i.d, easing: Easing.linear, useNativeDriver: true })).start()); }, []);
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>{items.map((i, k) =>
    <Animated.Text key={k} style={{ position: 'absolute', left: i.x, fontSize: i.s, opacity: op, transform: [{ translateY: i.v.interpolate({ inputRange: [0, 1], outputRange: up ? [H, -40] : [-40, H] }) }, { rotate: i.r + 'deg' }] }}>{e[k % e.length]}</Animated.Text>)}</View>;
}
function Twinkle() {
  const s = useRef([...Array(16)].map(() => ({ x: Math.random() * W, y: Math.random() * H, v: new Animated.Value(Math.random()) }))).current;
  useEffect(() => { s.forEach(i => Animated.loop(Animated.sequence([Animated.timing(i.v, { toValue: 1, duration: 1200 + Math.random() * 1500, useNativeDriver: true }), Animated.timing(i.v, { toValue: 0.1, duration: 1200, useNativeDriver: true })])).start()); }, []);
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>{s.map((i, k) => <Animated.Text key={k} style={{ position: 'absolute', left: i.x, top: i.y, opacity: i.v, fontSize: 14 }}>✨</Animated.Text>)}</View>;
}
function Pulse({ children }: any) {
  const s = useRef(new Animated.Value(1)).current;
  useEffect(() => { Animated.loop(Animated.sequence([Animated.timing(s, { toValue: 1.1, duration: 700, useNativeDriver: true }), Animated.timing(s, { toValue: 1, duration: 700, useNativeDriver: true })])).start(); }, []);
  return <Animated.View style={{ transform: [{ scale: s }] }}>{children}</Animated.View>;
}
function Fade({ children }: any) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, []);
  return <Animated.View style={{ width: '100%', alignItems: 'center', opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }] }}>{children}</Animated.View>;
}
function Card({ children }: any) {
  const m = useContext(Mood); // the deeper the love, the warmer the glow
  return <View style={[st.shadow, { shadowColor: m >= 4 ? C.rose : C.wine, shadowOpacity: 0.18 + m * 0.06, shadowRadius: 14 + m * 5 }]}>
    <BlurView intensity={45} tint="light" style={[st.card, { borderColor: m >= 4 ? 'rgba(255,225,235,0.95)' : 'rgba(255,255,255,0.85)' }]}>{children}</BlurView></View>;
}
const Txt = ({ children, big, script, midiumBig }: any) => <Text style={[st.txt, big && st.big, midiumBig && st.midiumBig, script && st.script]}>{children}</Text>;
function Btn({ label, onPress, off }: any) {
  const sc = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(sc, { toValue: v, useNativeDriver: true }).start();
  return <Animated.View style={{ width: '100%', transform: [{ scale: sc }], opacity: off ? 0.4 : 1 }}>
    <T disabled={off} activeOpacity={0.9} onPressIn={() => to(0.95)} onPressOut={() => to(1)} onPress={() => { Haptics.selectionAsync().catch(() => { }); onPress(); }}>
      <LinearGradient colors={[C.wine, C.rose]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.btn}><Text style={st.btnT}>{label}</Text></LinearGradient></T></Animated.View>;
}
function Flame({ on }: { on: boolean }) {
  const f = useRef(new Animated.Value(1)).current;
  useEffect(() => { Animated.loop(Animated.sequence([Animated.timing(f, { toValue: 1.3, duration: 250 + Math.random() * 200, useNativeDriver: true }), Animated.timing(f, { toValue: 0.85, duration: 250, useNativeDriver: true })])).start(); }, []);
  return <Animated.Text style={{ fontSize: 24, transform: [{ scaleY: f }] }}>{on ? '🔥' : '💨'}</Animated.Text>;
}
function Cake({ out, tap }: { out: number[]; tap: (k: number) => void }) {
  return <View style={{ alignItems: 'center', marginVertical: 10 }}>
    <View style={{ flexDirection: 'row', gap: 12 }}>{[...Array(cfg.candles)].map((_, k) => <T key={k} onPress={() => tap(k)} style={{ alignItems: 'center' }}><Flame on={!out.includes(k)} /><View style={st.candle} /></T>)}</View>
    <View style={[st.tier, { width: 140, backgroundColor: C.cream, borderColor: C.rose }]} />
    <View style={[st.tier, { width: 180, backgroundColor: C.cream, borderColor: C.rose }]} />
    <View style={[st.tier, { width: 230, backgroundColor: C.pink, borderColor: C.rose, height: 56 }]}><Text style={{ textAlign: 'center', color: C.wine }}>💖 💖 💖 💖</Text></View>
    <View style={[st.tier, { width: 260, backgroundColor: C.wine, borderColor: C.wine, height: 50, borderRadius: 9 }]} /></View>;
}

function Quiz({ qs, result, onDone }: any) {
  const [i, setI] = useState(0); const [sc, setSc] = useState(0);
  if (i >= qs.length) return <Card><Txt big>{result(sc)}</Txt><Txt>Score: {sc}/{qs.length} ⭐</Txt><Btn label="Done ❤️" onPress={onDone} /></Card>;
  return <Card><Txt>Question {i + 1}/{qs.length}</Txt><Txt big script>{qs[i].q}</Txt>{qs[i].o.map((o: string, k: number) => <Btn key={k} label={o} onPress={() => { setSc(sc + (k === qs[i].a ? 1 : 0)); setI(i + 1); }} />)}</Card>;
}
function Catch({ onDone }: any) {
  const [c, setC] = useState(0); const [pos, setPos] = useState({ x: 60, y: 150 });
  useEffect(() => { const t = setInterval(() => setPos({ x: Math.random() * (W - 100), y: 60 + Math.random() * 320 }), 850); return () => clearInterval(t); }, []);
  if (c >= 10) return <Card><Txt big script>{cfg.catchMessage}</Txt><Btn label="Done ❤️" onPress={onDone} /></Card>;
  return <View style={{ height: 460, width: '100%' }}><Txt big>{c}/10 ❤️</Txt><T onPress={() => { Haptics.impactAsync().catch(() => { }); setC(c + 1); }} style={{ position: 'absolute', left: pos.x, top: pos.y }}><Text style={{ fontSize: 60 }}>💗</Text></T></View>;
}
function Challenge({ onDone }: any) {
  const [c, setC] = useState('');
  return <Card><Txt big script>{c || 'Tap karo, challenge pao 🎲'}</Txt><Btn label="Naya challenge 🎲" onPress={() => setC(cfg.challenges[Math.floor(Math.random() * cfg.challenges.length)])} /><Btn off={!c} label="Done ❤️" onPress={onDone} /></Card>;
}
function Unlock({ onDone }: any) {
  const [v, setV] = useState(''); const ok = v === cfg.unlock.code;
  return <Card><Txt>🔐 {cfg.unlock.hint}</Txt><TextInput value={v} onChangeText={setV} keyboardType="number-pad" style={st.input} placeholder="• • • •" />{ok ? <><Txt big script>{cfg.unlock.message}</Txt><Btn label="Done ❤️" onPress={onDone} /></> : v.length >= cfg.unlock.code.length && <Txt>Oops, galat code 🙈</Txt>}</Card>;
}
function Games({ p, save, back, g, setG }: any) {
  const fin = (n: number) => { if (!p.g.includes(n)) save({ ...p, g: [...p.g, n] }); setG(0); };
  const names = ['How Well Do You Know Me? 🤔', 'Find My Love 💘', 'Our Memory Quiz 📸', 'Love Challenge 🎲', 'Unlock My Heart 🔐'];
  if (g === 1) return <Quiz qs={cfg.knowMe} result={(n: number) => [...cfg.knowMeResult].reverse().find(r => n >= r.min)!.text} onDone={() => fin(1)} />;
  if (g === 2) return <Catch onDone={() => fin(2)} />;
  if (g === 3) return <Quiz qs={cfg.memoryQuiz} result={() => cfg.memoryResult} onDone={() => fin(3)} />;
  if (g === 4) return <Challenge onDone={() => fin(4)} />;
  if (g === 5) return <Unlock onDone={() => fin(5)} />;
  return <Card><Txt big script>Love Challenges ({p.g.length}/5)</Txt>{names.map((n, k) => <Btn key={k} label={(p.g.includes(k + 1) ? '✅ ' : '') + n} onPress={() => setG(k + 1)} />)}<Btn off={p.g.length < 5} label="Continue 🎁" onPress={back} /></Card>;
}

export default function ClassicJourney() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ step?: string }>();
  const music = useMusic();
  const [p, setP] = useState<P>({ u: 1, g: [], l: [] });
  const [s, setS] = useState(() => { const n = Number(params.step); return n >= 1 && n <= 5 ? n : 1; }); const [open, setOpen] = useState(-1);
  const [out, setOut] = useState<number[]>([]); const [fin, setFin] = useState(false); const mute = !music.enabled;
  useEffect(() => { AsyncStorage.getItem(STORAGE_KEYS.classic).then(v => v && setP(JSON.parse(v))).catch(() => { }); }, []);
  const toggle = music.toggle;
  const save = (n: P) => { setP(n); AsyncStorage.setItem(STORAGE_KEYS.classic, JSON.stringify(n)).catch(() => { }); };
  const done = (L: number) => { Haptics.notificationAsync().catch(() => { }); save({ ...p, u: Math.max(p.u, L + 1) }); setS(0); };
  const [g, setG] = useState(0);
  const go = (L: number) => { setOpen(-1); setG(0); setS(L); };
  // ‹ Back: close an open letter / mini-game first, otherwise return to the steps menu
  const back = () => { Haptics.selectionAsync().catch(() => { }); if (open >= 0) setOpen(-1); else if (s === 4 && g) setG(0); else { setG(0); setS(0); } };
  useEffect(() => { const h = BackHandler.addEventListener('hardwareBackPress', () => { if (s === 0) return false; back(); return true; }); return () => h.remove(); }, [s, open, g]);
  const lvl = s === 0 ? Math.min(p.u, 5) : s;
  const names = ['Birthday Welcome 🎂', 'Cake Surprise 🕯️', 'Love Letters 💌', 'Love Challenges 🎮', 'Final Surprise ❤️'];

  let body: React.ReactNode;
  if (s === 0) body = <Card><Txt big script>Chalo, aage badhein ✨</Txt>{names.map((n, k) => <Btn key={k} off={p.u < k + 1} label={(p.u > k + 1 ? '✅ ' : p.u < k + 1 ? '🔒 ' : '') + n} onPress={() => go(k + 1)} />)}</Card>;
  else if (s === 1) body = <Card><HerPhoto /><Txt>🎂 {cfg.date} 🎂</Txt><Pulse><Txt big script>{cfg.welcomeTitle}</Txt></Pulse><Btn label="Enter My Little World 💫" onPress={() => { music.start(); done(1); }} /></Card>;
  else if (s === 2) body = <Card><Cake out={out} tap={k => { if (!out.includes(k)) { Haptics.impactAsync().catch(() => { }); setOut([...out, k]); } }} />
    {out.length < cfg.candles ? <Txt>Candles pe tap karke phoonk maro! 🌬️</Txt> : <><Txt midiumBig script>{cfg.cakeMessage}</Txt><Btn label="Aage chalo 💌" onPress={() => done(2)} /></>}</Card>;
  else if (s === 3) body = <Card><Txt big script>Love Letters ({p.l.length}/5)</Txt>{open >= 0 ? <><View style={st.paper}>{(cfg.letters[open] as any).photo && <View style={{ alignSelf: 'center', transform: [{ rotate: '-3deg' }] }}><View style={st.mini}><Photo src={(cfg.letters[open] as any).photo} size={150} /></View></View>}<Text style={st.t2}>{cfg.letters[open].t}</Text><Text style={st.letter}>{cfg.letters[open].m}</Text><Text style={st.sig}>— {cfg.me} ❤️</Text></View><Btn label="Band karo 💌" onPress={() => setOpen(-1)} /></> : cfg.letters.map((l, k) => <Btn key={k} label={(p.l.includes(k) ? '💌 ' : '✉️ ') + l.t} onPress={() => { setOpen(k); if (!p.l.includes(k)) save({ ...p, l: [...p.l, k] }); }} />)}<Btn off={p.l.length < 5} label="Continue 🎮" onPress={() => done(3)} /></Card>;
  else if (s === 4) body = <Games p={p} save={save} back={() => done(4)} g={g} setG={setG} />;
  else body = <View style={{ width: '100%', alignItems: 'center', gap: 16, paddingVertical: 10 }}><Memories /><Card><Typewriter text={cfg.finalLetter} style={st.letter} /></Card><Pulse><Text style={st.iluv}>I LOVE YOU ❤️</Text></Pulse>{fin ? <Fade><Card><Txt big script>{cfg.lastSurprise}</Txt></Card></Fade> : <Btn label="One Last Surprise 🎁" onPress={() => { Haptics.notificationAsync().catch(() => { }); setFin(true); }} />}</View>;

  return <Mood.Provider value={lvl}><MoodBg lvl={lvl} inset={insets.top}><StatusBar barStyle="dark-content" />
    <Twinkle />
    <Rain key={'amb' + lvl} e={['💗', '💕', '🤍', '💞', '🌸']} n={lvl * 3} op={0.15 + lvl * 0.07} />
    {s === 1 && <Rain e={['❤️', '⭐', '💖', '🌸']} />}
    {(s === 5 || (s === 2 && out.length >= cfg.candles)) && <Rain e={['❤️', '💖', '💕', '🎉', '🎊']} n={28} up={s === 5} />}
    {s === 5 && fin && <Rain key="burst" e={['❤️', '💘', '💝', '💖', '🌹']} n={26} up={false} op={0.9} />}
    <View style={st.bar}><T onPress={() => (s === 0 ? router.back() : go(0))} accessibilityLabel="Home"><Text style={{ fontSize: 22 }}>🏠</Text></T>
      <View style={st.track}><LinearGradient colors={[C.pink, C.rose]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[st.fill, { width: `${(Math.min(p.u - 1, 5) / 5) * 100}%` }]} /></View>
      <Heartbeat lvl={lvl} />
      <T onPress={toggle}><Text style={{ fontSize: 20 }}>{mute ? '🔇' : '🎵'}</Text></T></View>
    {!!cfg.loveLevels[lvl] && <Fade key={'lv' + lvl}><Text style={st.level}>Love level: {cfg.loveLevels[lvl]}</Text></Fade>}
    {s > 0 && <Fade key={'bk' + s}><View style={st.backRow}><T onPress={back} activeOpacity={0.8} hitSlop={10}><BlurView intensity={40} tint="light" style={st.backBtn}><Text style={st.backIc}>‹</Text><Text style={st.backT}>{open >= 0 || (s === 4 && g) ? 'Back' : 'Steps'}</Text></BlurView></T></View></Fade>}
    <ScrollView key={'scroll-' + s + '-' + open + '-' + g} style={{ flex: 1 }} contentContainerStyle={[st.center, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"><Fade key={s + '-' + open + '-' + g}>{body}</Fade></ScrollView></MoodBg></Mood.Provider>;
}

const st = StyleSheet.create({
  root: { flex: 1, paddingTop: 44 },
  // flexGrow (not flex) so short steps stay centred and tall steps scroll
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  backRow: { width: '100%', paddingHorizontal: 16, marginTop: 10, alignItems: 'flex-start' },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 10, paddingRight: 14, paddingVertical: 6, borderRadius: 20, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.45)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)' },
  backIc: { fontSize: 24, lineHeight: 28, color: C.wine, fontWeight: '600', marginTop: -3 },
  backT: { fontSize: 13, color: C.wine, fontWeight: '600', letterSpacing: 0.4 },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.6)', overflow: 'hidden' }, fill: { height: 10, borderRadius: 5 },
  shadow: { width: '100%', borderRadius: 28, shadowColor: C.wine, shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  card: { alignItems: 'center', gap: 12, padding: 36, borderRadius: 28, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.35)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.85)' },
  txt: { fontSize: 14, color: C.wine, textAlign: 'center' },
  big: { fontSize: 24, fontWeight: '700' },
  midiumBig: { fontSize: 16, fontWeight: '700' },
  script: { fontFamily: 'serif', fontStyle: 'italic', lineHeight: 32, textShadowColor: 'rgba(255,255,255,0.8)', textShadowRadius: 6 },
  btn: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 22 },
  btnT: { color: C.cream, textAlign: 'center', fontSize: 12, fontWeight: '600', letterSpacing: 0.5 },
  input: { backgroundColor: C.cream, borderRadius: 14, padding: 10, width: '60%', textAlign: 'center', fontSize: 24, letterSpacing: 8 },
  candle: { width: 8, height: 34, backgroundColor: C.lavender, borderRadius: 3 },
  tier: { height: 44, borderWidth: 2, borderRadius: 14, justifyContent: 'center', marginTop: -2 },
  paper: { width: '100%', backgroundColor: C.cream, borderRadius: 14, padding: 18, gap: 10, borderLeftWidth: 4, borderLeftColor: C.rose },
  t2: { color: C.rose, fontWeight: '700', fontSize: 15 },
  letter: { fontFamily: 'serif', fontStyle: 'italic', fontSize: 16, lineHeight: 22, color: C.wine, textAlign: 'center' },
  sig: { alignSelf: 'flex-end', color: C.wine, fontFamily: 'serif', fontStyle: 'italic' },
  level: { marginTop: 6, fontSize: 12, color: C.wine, fontFamily: 'serif', fontStyle: 'italic', letterSpacing: 0.5, opacity: 0.85 },
  hint: { fontSize: 11, color: C.rose, textAlign: 'center', marginTop: 6, fontStyle: 'italic' },
  halo: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: C.pink, shadowColor: C.rose, shadowOpacity: 0.8, shadowRadius: 20, elevation: 6 },
  ring: { padding: 5, borderRadius: 70, backgroundColor: C.cream, borderWidth: 2, borderColor: C.rose },
  polaroid: { backgroundColor: '#FFFFFF', padding: 12, paddingBottom: 16, borderRadius: 6, alignItems: 'center', shadowColor: C.wine, shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 7 },
  tape: { position: 'absolute', top: -10, width: 70, height: 22, backgroundColor: 'rgba(247,198,212,0.75)', transform: [{ rotate: '-4deg' }], zIndex: 2 },
  mini: { backgroundColor: '#FFFFFF', padding: 8, paddingBottom: 18, borderRadius: 4, shadowColor: C.wine, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  cap: { marginTop: 12, fontFamily: 'serif', fontStyle: 'italic', fontSize: 18, color: C.wine, textAlign: 'center' },
  date: { fontSize: 11, color: C.rose, marginTop: 2, textAlign: 'center' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(109,18,48,0.25)' },
  dotOn: { width: 20, backgroundColor: C.wine },
  note: { fontFamily: 'serif', fontStyle: 'italic', fontSize: 15, lineHeight: 20, color: C.wine, textAlign: 'center', paddingHorizontal: 18, marginTop: 4 },
  iluv: { textAlign: 'center', fontSize: 40, color: C.wine, fontFamily: 'serif', fontWeight: '800', textShadowColor: C.pink, textShadowRadius: 14 },
});
