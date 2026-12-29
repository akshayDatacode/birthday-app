import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Challenge, ShareTheme } from '../../config/types';
import { Txt } from '../Typography';
import { colors, gradients, radius } from '../../utils/theme';

const THEMES: Record<ShareTheme, { label: string; bg: readonly [string, string, ...string[]]; ink: string; accent: string; panel: string; border: string; deco: string[] }> = {
  love: { label: '💗 Love', bg: gradients.blush, ink: colors.burgundy, accent: colors.roseGold, panel: 'rgba(255,255,255,0.75)', border: colors.roseGoldLight, deco: ['💗', '💕', '🌸', '💗'] },
  fun: { label: '🎉 Fun', bg: ['#FFF1B8', '#F7C6D4', '#E4D6F7'], ink: colors.burgundyDeep, accent: '#C2185B', panel: '#FFFFFF', border: '#E86A92', deco: ['🎉', '⭐', '🤪', '🎈'] },
  mystery: { label: '🔮 Mystery', bg: ['#160A2E', '#2E1457', '#4A1D6B'], ink: '#F4ECFF', accent: '#C9A8FF', panel: 'rgba(255,255,255,0.08)', border: 'rgba(201,168,255,0.6)', deco: ['✨', '🔮', '🌙', '✨'] },
};
export const SHARE_THEMES = Object.keys(THEMES) as ShareTheme[];
export const shareThemeLabel = (t: ShareTheme) => THEMES[t].label;
export const defaultTheme = (c: Challenge): ShareTheme => (c.category === 'Mystery' ? 'mystery' : c.category === 'Funny' ? 'fun' : 'love');

type Props = { challenge: Challenge; number: string; date: string; heading: string; brand: string; theme: ShareTheme };

/** The on-screen preview IS what gets captured, so they can't differ. Nothing is truncated: the card grows. */
export const ChallengeShareCard = React.forwardRef<React.ComponentRef<typeof View>, Props>(function ChallengeShareCard({ challenge, number, date, heading, brand, theme }, ref) {
  const t = THEMES[theme];
  return (
    <View ref={ref} collapsable={false} testID="share-card">
      <LinearGradient colors={t.bg} style={[s.card, { borderColor: t.border }]}>
        <View style={s.deco}>{t.deco.map((d, i) => <Txt key={i} style={s.decoIc}>{d}</Txt>)}</View>
        <Txt variant="label" center color={t.accent}>{heading}</Txt>
        <Txt style={s.hero}>{challenge.emoji}</Txt>
        <Txt variant="h1" center color={t.ink}>{challenge.title}</Txt>
        <View style={[s.panel, { backgroundColor: t.panel, borderColor: t.border }]}>
          <Txt variant="italic" center color={t.ink}>{challenge.description}</Txt>
        </View>
        <Txt variant="caption" center color={t.accent}>Challenge {number} · {challenge.category} · {date}</Txt>
        <Txt variant="script" center color={t.ink} style={s.brand}>{brand}</Txt>
      </LinearGradient>
    </View>
  );
});

const s = StyleSheet.create({
  card: { borderRadius: radius.xl, borderWidth: 2, padding: 22, gap: 10, alignItems: 'stretch' },
  deco: { flexDirection: 'row', justifyContent: 'space-between' },
  decoIc: { fontSize: 22, lineHeight: 28 },
  hero: { fontSize: 56, lineHeight: 68, textAlign: 'center' },
  panel: { borderRadius: radius.lg, borderWidth: 1, padding: 16 },
  brand: { fontSize: 26, lineHeight: 36 },
});
