import React from 'react';
import { StyleSheet, View } from 'react-native';
import { birthdayConfig as cfg } from '../config/birthdayConfig';
import type { SurpriseRef } from '../config/types';
import { colors } from "../utils/theme";
import { Photo } from './Photo';
import { Txt } from './Typography';

/** Renders an unlockable surprise (note, secret letter or photo) from the config. */
export function SurpriseView({ surprise, compact }: { surprise: SurpriseRef; compact?: boolean }) {
  if (surprise.type === 'note') {
    return (
      <View style={s.paper}>
        <Txt variant="label" center>{surprise.title}</Txt>
        <Txt variant="italic" center style={s.letter}>{surprise.text}</Txt>
      </View>
    );
  }
  if (surprise.type === 'letter') {
    const l = cfg.secretLetters[surprise.id];
    if (!l) return null;
    return (
      <View style={s.paper}>
        {l.photo ? <View style={s.polaroid}><Photo src={l.photo} width={150} height={150} radius={4} /></View> : null}
        <Txt variant="h2" color={colors.roseGold} center>{l.title}</Txt>
        <Txt variant="italic" style={[s.letter, compact && { fontSize: 15 }]} numberOfLines={compact ? 6 : undefined}>{l.body}</Txt>
        <Txt variant="script" style={s.sig}>— {cfg.myName}</Txt>
      </View>
    );
  }
  const p = cfg.secretPhotos[surprise.id];
  if (!p) return null;
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <View style={[s.polaroid, { transform: [{ rotate: '-2deg' }] }]}>
        <Photo src={p.photo} emoji={p.emoji} width={compact ? 170 : 230} height={compact ? 170 : 230} radius={4} />
        <Txt variant="italic" center style={{ marginTop: 8 }}>{p.caption}</Txt>
      </View>
      <Txt center color={colors.textSoft} style={{ paddingHorizontal: 8 }}>{p.note}</Txt>
    </View>
  );
}

const s = StyleSheet.create({
  paper: { backgroundColor: colors.ivory, borderRadius: 16, padding: 18, gap: 10, borderLeftWidth: 4, borderLeftColor: colors.roseGold, width: '100%' },
  letter: { color: colors.burgundy, fontSize: 16, lineHeight: 25 },
  sig: { alignSelf: 'flex-end', fontSize: 26, lineHeight: 34 },
  polaroid: { alignSelf: 'center', backgroundColor: '#fff', padding: 10, paddingBottom: 14, borderRadius: 4, shadowColor: colors.burgundy, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
});
