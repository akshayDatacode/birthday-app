import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { GiftId, SurpriseRef } from '../../config/types';
import { Button, GlassCard, PressableScale, Screen, SurpriseView, Txt } from '../../components';
import { useGame } from '../../hooks/useGame';
import { colors, radius } from '../../utils/theme';
import { GiftContent } from '../gift-shop/GiftContent';

type Open = { kind: 'surprise'; s: SurpriseRef } | { kind: 'gift'; id: GiftId } | { kind: 'open-when'; i: number };

/** Every letter, photo, note and gift she has unlocked, in one treasure chest. */
export default function TreasuresScreen() {
  const { state } = useGame();
  const [open, setOpen] = useState<Open | null>(null);
  const letterIds = Object.keys(cfg.secretLetters);
  const photoIds = Object.keys(cfg.secretPhotos);
  const notes = cfg.missions.filter(m => m.surprise.type === 'note' && state.unlockedNotes.includes(m.id));
  const gifts = cfg.gifts.filter(g => state.purchases[g.id]);
  const unlockedLetters = letterIds.filter(id => state.unlockedLetters.includes(id)).length;

  return (
    <Screen title="My Treasures" subtitle="Everything you've unlocked">
      <Txt variant="label">Open-when letters · always yours</Txt>
      {cfg.classic.letters.map((l, i) => (
        <PressableScale key={i} onPress={() => setOpen({ kind: 'open-when', i })} style={s.row} testID={`openwhen-${i}`}>
          <Txt style={{ fontSize: 24 }}>✉️</Txt><Txt variant="title" style={{ flex: 1 }}>{l.t}</Txt><Txt>›</Txt>
        </PressableScale>
      ))}

      <Txt variant="label">Secret letters · {unlockedLetters}/{letterIds.length}</Txt>
      <View style={s.grid}>
        {letterIds.map((id, i) => {
          const got = state.unlockedLetters.includes(id);
          return (
            <Animated.View key={id} entering={FadeInDown.delay(i * 40)} style={{ width: '48.5%' }}>
              <PressableScale disabled={!got} onPress={() => setOpen({ kind: 'surprise', s: { type: 'letter', id } })} style={[s.tile, !got && s.locked]} testID={`letter-${id}`}>
                <Txt style={{ fontSize: 30 }}>{got ? '💌' : '🔒'}</Txt>
                <Txt variant="caption" center numberOfLines={2}>{got ? cfg.secretLetters[id].title : 'Sealed — keep playing'}</Txt>
              </PressableScale>
            </Animated.View>
          );
        })}
      </View>

      <Txt variant="label">Photos · {photoIds.filter(id => state.unlockedPhotos.includes(id)).length}/{photoIds.length}</Txt>
      <View style={s.grid}>
        {photoIds.map(id => {
          const got = state.unlockedPhotos.includes(id);
          return (
            <View key={id} style={{ width: '31.5%' }}>
              <PressableScale disabled={!got} onPress={() => setOpen({ kind: 'surprise', s: { type: 'photo', id } })} style={[s.tile, { minHeight: 100 }, !got && s.locked]}>
                <Txt style={{ fontSize: 30 }}>{got ? cfg.secretPhotos[id].emoji : '🔒'}</Txt>
                <Txt variant="caption" center numberOfLines={2}>{got ? cfg.secretPhotos[id].caption : 'Hidden'}</Txt>
              </PressableScale>
            </View>
          );
        })}
      </View>

      <Txt variant="label">Mission notes · {notes.length}</Txt>
      {notes.length === 0 ? <GlassCard><Txt variant="italic" center>Complete missions to collect little notes 💞</Txt></GlassCard> : notes.map(m => (
        <PressableScale key={m.id} onPress={() => setOpen({ kind: 'surprise', s: m.surprise })} style={s.row}>
          <Txt style={{ fontSize: 22 }}>{m.emoji}</Txt>
          <View style={{ flex: 1 }}><Txt variant="title">{m.surprise.type === 'note' ? m.surprise.title : m.title}</Txt><Txt variant="caption">Mission {m.id}</Txt></View><Txt>›</Txt>
        </PressableScale>
      ))}

      <Txt variant="label">Gifts · {gifts.length}/{cfg.gifts.length}</Txt>
      {gifts.length === 0 ? <GlassCard><Txt variant="italic" center>Your gift shelf is empty — the Gift Shop is waiting 🛍️</Txt></GlassCard> : gifts.map(g => (
        <PressableScale key={g.id} onPress={() => setOpen({ kind: 'gift', id: g.id })} style={s.row} testID={`treasure-gift-${g.id}`}>
          <Txt style={{ fontSize: 24 }}>{g.emoji}</Txt><Txt variant="title" style={{ flex: 1 }}>{g.name}</Txt><Txt>›</Txt>
        </PressableScale>
      ))}

      <Modal transparent visible={!!open} animationType="fade" onRequestClose={() => setOpen(null)}>
        <View style={s.backdrop}>
          {open && (
            <Animated.View entering={ZoomIn.springify().damping(15)} style={s.sheet}>
              <ScrollView contentContainerStyle={{ gap: 14 }} showsVerticalScrollIndicator={false}>
                {open.kind === 'surprise' ? <SurpriseView surprise={open.s} /> : open.kind === 'gift' ? <GiftContent id={open.id} pick={state.purchases[open.id]?.pick} /> : (
                  <View style={s.paper}>
                    <Txt variant="h2" color={colors.roseGold}>{cfg.classic.letters[open.i].t}</Txt>
                    <Txt variant="italic">{cfg.classic.letters[open.i].m}</Txt>
                    <Txt variant="script" style={{ alignSelf: 'flex-end', fontSize: 26 }}>— {cfg.myName}</Txt>
                  </View>
                )}
                <Button label="Close" onPress={() => setOpen(null)} testID="close-treasure" />
              </ScrollView>
            </Animated.View>
          )}
        </View>
      </Modal>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.72)', borderRadius: radius.md, padding: 14, borderWidth: 1, borderColor: colors.glassBorder },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  tile: { backgroundColor: 'rgba(255,255,255,0.78)', borderRadius: radius.md, padding: 12, alignItems: 'center', gap: 6, minHeight: 96, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.roseGoldLight },
  locked: { backgroundColor: 'rgba(255,255,255,0.4)', borderColor: colors.glassBorder },
  backdrop: { flex: 1, backgroundColor: 'rgba(74,13,34,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  sheet: { width: '100%', maxWidth: 440, maxHeight: '88%', backgroundColor: colors.cream, borderRadius: radius.xl, padding: 20, borderWidth: 2, borderColor: colors.roseGoldLight },
  paper: { backgroundColor: colors.ivory, borderRadius: 16, padding: 18, gap: 10, borderLeftWidth: 4, borderLeftColor: colors.roseGold },
});
