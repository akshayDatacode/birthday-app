import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../config/birthdayConfig';
import { colors, gradients } from '../utils/theme';
import { Txt } from './Typography';

/** The Birthday Queen certificate (gift shop crown + final surprise). */
export function Certificate() {
  const c = cfg.certificate;
  return (
    <LinearGradient colors={['#FFFDF5', '#FFF1DA']} style={s.outer}>
      <View style={s.inner}>
        <Txt style={{ fontSize: 44, textAlign: 'center' }}>👑</Txt>
        <Txt variant="label" center color={colors.gold}>✦ {c.title} ✦</Txt>
        <Txt variant="script" center style={{ fontSize: 40, lineHeight: 50 }}>{cfg.herName}</Txt>
        <Txt variant="italic" center style={{ fontSize: 15, lineHeight: 23 }}>{c.body(cfg.herDisplayName)}</Txt>
        <View style={s.foot}>
          <View style={{ alignItems: 'center' }}><Txt variant="script" style={{ fontSize: 26 }}>{c.signedBy}</Txt><View style={s.sigLine} /><Txt variant="caption">Royal Signature</Txt></View>
          <LinearGradient colors={gradients.gold} style={s.seal}><Txt style={{ fontSize: 24 }}>🎂</Txt><Txt variant="caption" color={colors.burgundyDeep}>{cfg.birthday.label}</Txt></LinearGradient>
        </View>
      </View>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  outer: { borderRadius: 14, padding: 8, borderWidth: 3, borderColor: colors.gold },
  inner: { borderWidth: 1.5, borderColor: colors.gold, borderRadius: 8, padding: 16, gap: 8, borderStyle: 'dashed' },
  foot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 8 },
  sigLine: { width: 110, height: 1, backgroundColor: colors.burgundy, marginVertical: 2 },
  seal: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
});
