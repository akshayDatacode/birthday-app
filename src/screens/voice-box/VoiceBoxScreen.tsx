import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, withDelay, cancelAnimation } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { VoiceCategory, VoiceNote } from '../../config/types';
import { GlassCard, PressableScale, Screen, Txt } from '../../components';
import { useMusic } from '../../hooks/useMusic';
import { colors, radius } from '../../utils/theme';

const BARS = 28;

function Bar({ i, playing, color }: { i: number; playing: boolean; color: string }) {
  const h = useSharedValue(0.25);
  const base = 0.25 + 0.6 * Math.abs(Math.sin(i * 1.7));
  useEffect(() => {
    if (playing) h.value = withDelay(i * 25, withRepeat(withSequence(withTiming(base, { duration: 260 + (i % 5) * 40 }), withTiming(0.2 + (i % 3) * 0.1, { duration: 300 })), -1, true));
    else { cancelAnimation(h); h.value = withTiming(0.18 + base * 0.25, { duration: 300 }); }
  }, [playing]);
  const st = useAnimatedStyle(() => ({ height: `${h.value * 100}%` }));
  return <Animated.View style={[s.bar, { backgroundColor: color }, st]} />;
}

/** Animated waveform: bars dance while audio plays. */
function Waveform({ playing, progress, color }: { playing: boolean; progress: number; color: string }) {
  return (
    <View style={s.wave}>
      {Array.from({ length: BARS }, (_, i) => <Bar key={i} i={i} playing={playing} color={i / BARS <= progress ? color : 'rgba(109,18,48,0.2)'} />)}
    </View>
  );
}

const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function Player({ note }: { note: VoiceNote }) {
  const player = useAudioPlayer(note.file);
  const status = useAudioPlayerStatus(player);
  const music = useMusic();
  const release = useRef<null | (() => void)>(null);
  const cat = cfg.voiceCategories[note.category];
  // pause background music while my voice plays
  useEffect(() => {
    if (status.playing && !release.current) release.current = music.hold();
    if (!status.playing && release.current) { release.current(); release.current = null; }
  }, [status.playing]);
  useEffect(() => () => release.current?.(), []);
  useEffect(() => { if (status.didJustFinish) player.seekTo(0).catch(() => {}); }, [status.didJustFinish]);
  const dur = status.duration || 0;
  const progress = dur ? status.currentTime / dur : 0;
  const toggle = () => { if (status.playing) player.pause(); else { if (dur && status.currentTime >= dur - 0.2) player.seekTo(0).catch(() => {}); player.play(); } };
  const replay = () => { player.seekTo(0).catch(() => {}); player.play(); };
  return (
    <GlassCard strong style={{ gap: 14, alignItems: 'center' }}>
      <Txt style={{ fontSize: 44 }}>{cat.emoji}</Txt>
      <Txt variant="h2" center>{note.title}</Txt>
      <Txt variant="italic" center color={colors.textSoft}>{note.note}</Txt>
      <Waveform playing={status.playing} progress={progress} color={cat.color} />
      <View style={s.times}><Txt variant="caption">{fmt(status.currentTime || 0)}</Txt><Txt variant="caption">{dur ? fmt(dur) : '--:--'}</Txt></View>
      <View style={s.controls}>
        <PressableScale onPress={replay} style={s.small} testID="replay" accessibilityLabel="Replay"><Txt style={{ fontSize: 20 }}>↺</Txt></PressableScale>
        <PressableScale onPress={toggle} style={[s.play, { backgroundColor: cat.color }]} testID="play-pause" accessibilityLabel={status.playing ? 'Pause' : 'Play'}>
          <Txt style={{ fontSize: 28, color: '#fff' }}>{status.playing ? '❚❚' : '▶'}</Txt>
        </PressableScale>
        <PressableScale onPress={() => player.seekTo(Math.min(dur, (status.currentTime || 0) + 10)).catch(() => {})} style={s.small} accessibilityLabel="Forward 10 seconds"><Txt variant="caption">+10s</Txt></PressableScale>
      </View>
    </GlassCard>
  );
}

function NotRecorded({ note }: { note: VoiceNote }) {
  const cat = cfg.voiceCategories[note.category];
  return (
    <GlassCard strong style={{ gap: 12, alignItems: 'center' }}>
      <Txt style={{ fontSize: 44 }}>{cat.emoji}</Txt>
      <Txt variant="h2" center>{note.title}</Txt>
      <Waveform playing={false} progress={0} color={cat.color} />
      <Txt variant="italic" center color={colors.textSoft}>{cfg.myName} is still recording this one 🎙️{'\n'}Check back soon — it will be worth it.</Txt>
    </GlassCard>
  );
}

/** Personal audio messages, grouped by mood. Local files only (works offline). */
export default function VoiceBoxScreen() {
  const { cat } = useLocalSearchParams<{ cat?: string }>();
  const cats = Object.keys(cfg.voiceCategories) as VoiceCategory[];
  const [sel, setSel] = useState<VoiceCategory>(cats.includes(cat as VoiceCategory) ? (cat as VoiceCategory) : 'morning');
  const notes = useMemo(() => cfg.voiceNotes.filter(n => n.category === sel), [sel]);
  const [idx, setIdx] = useState(0);
  const note = notes[Math.min(idx, notes.length - 1)];
  return (
    <Screen title="My Voice Box" subtitle="Press play, hear me">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {cats.map(c => {
          const m = cfg.voiceCategories[c];
          const on = c === sel;
          return (
            <PressableScale key={c} onPress={() => { setSel(c); setIdx(0); }} style={[s.chip, on && { backgroundColor: m.color, borderColor: m.color }]} testID={`voice-cat-${c}`}>
              <Txt variant="caption" color={on ? '#fff' : colors.burgundy}>{m.emoji} {m.title}</Txt>
            </PressableScale>
          );
        })}
      </ScrollView>
      {note ? (
        <Animated.View key={note.id} entering={FadeIn}>
          {note.file ? <Player note={note} /> : <NotRecorded note={note} />}
        </Animated.View>
      ) : (
        <GlassCard><Txt center>No recordings in this category yet 🎙️</Txt></GlassCard>
      )}
      {notes.length > 1 && notes.map((n, k) => (
        <PressableScale key={n.id} onPress={() => setIdx(k)} style={[s.row, k === idx && { borderColor: colors.roseGold }]}>
          <Txt>{n.file ? '🎧' : '⏳'}</Txt><Txt variant="title" style={{ flex: 1 }}>{n.title}</Txt>
        </PressableScale>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1.5, borderColor: colors.glassBorder },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 64, alignSelf: 'stretch', justifyContent: 'center' },
  bar: { width: 5, borderRadius: 3 },
  times: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch' },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 22 },
  play: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  small: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.roseGoldLight },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: radius.md, padding: 12, borderWidth: 1.5, borderColor: 'transparent' },
});
