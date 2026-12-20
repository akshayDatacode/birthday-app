import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../config/birthdayConfig';
import { colors } from '../utils/theme';
import { Txt } from './Typography';

export function GoldenTicket() {
  const g = cfg.goldenTicket;
  return (
    <LinearGradient colors={['#F9E08B', '#E6B84A', '#C8922E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.t}>
      <View style={s.notchL} /><View style={s.notchR} />
      <Txt variant="label" center color={colors.burgundyDeep}>✦ ✦ ✦</Txt>
      <Txt variant="hero" center color={colors.burgundyDeep}>{g.title}</Txt>
      <Txt variant="title" center color={colors.burgundy}>{g.subtitle}</Txt>
      <View style={s.line} />
      <Txt variant="italic" center color={colors.burgundyDeep} testID="golden-promise">{g.promise}</Txt>
      <Txt variant="caption" center color={colors.burgundy}>{g.howToRedeem}</Txt>
      <Txt variant="script" center style={{ fontSize: 26 }}>— {cfg.myName}</Txt>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  t: { borderRadius: 18, padding: 22, gap: 8, borderWidth: 2, borderColor: '#FFF3C4' },
  notchL: { position: 'absolute', left: -14, top: '45%', width: 28, height: 28, borderRadius: 14, backgroundColor: colors.cream },
  notchR: { position: 'absolute', right: -14, top: '45%', width: 28, height: 28, borderRadius: 14, backgroundColor: colors.cream },
  line: { height: 1, borderTopWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(74,13,34,0.35)', marginVertical: 4 },
});
