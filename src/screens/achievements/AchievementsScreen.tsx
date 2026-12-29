import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, GlassCard, ProgressBar, Screen, Txt } from '../../components';
import { GAMES } from '../../games';
import { useGame, useStats } from '../../hooks/useGame';
import { colors, gradients, radius } from '../../utils/theme';

/** Progress dashboard: level, XP, coins, badges and per-area progress. */
export default function AchievementsScreen() {
  const { state, resetAll } = useGame();
  const router = useRouter();
  const st = useStats();
  const [confirm, setConfirm] = useState(0);
  const lv = st.level;
  const areas = [
    { label: 'Missions', v: st.missionsDone, max: 23, e: '🎯' },
    { label: 'Arcade wins', v: state.rewardedGames.length, max: GAMES.length, e: '🕹️' },
    { label: 'Museum rooms', v: state.museumVisited.length, max: cfg.museum.length, e: '🏛️' },
    { label: 'Reasons found', v: state.bags.reasons?.history.length ?? 0, max: cfg.reasons.length, e: '🫙' },
    { label: 'Fortunes', v: Math.min(state.bags.fortunes?.history.length ?? 0, cfg.fortunes.length), max: cfg.fortunes.length, e: '🔮' },
    { label: 'Bucket list', v: (state.bucket ?? []).filter(b => b.done).length, max: (state.bucket ?? []).length || 25, e: '📝' },
    { label: 'Gifts', v: Object.keys(state.purchases).length, max: cfg.gifts.length, e: '🛍️' },
  ];
  const reset = () => {
    const go = () => { resetAll(); setConfirm(0); };
    if (Platform.OS === 'web') { if (confirm) go(); else setConfirm(1); return; }
    Alert.alert('Reset everything?', 'All XP, coins, missions and gifts will be erased. This cannot be undone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Erase all', style: 'destructive', onPress: go }]);
  };
  return (
    <Screen title="Achievements" subtitle="Your birthday adventure progress">
      <LinearGradient colors={gradients.button} style={s.level}>
        <Txt variant="label" color={colors.blush}>Level {lv.level}</Txt>
        <Txt variant="hero" color={colors.cream}>{lv.title}</Txt>
        <ProgressBar value={lv.progress} colors={gradients.gold} />
        <Txt variant="caption" color={colors.blush}>{lv.next ? `${st.xp} / ${lv.next.xp} XP → ${lv.next.title}` : `${st.xp} XP · max level reached 🏆`}</Txt>
        <View style={s.chips}>
          <View style={s.chip}><Txt variant="title" color={colors.cream}>⭐ {st.xp}</Txt><Txt variant="caption" color={colors.blush}>XP</Txt></View>
          <View style={s.chip}><Txt variant="title" color={colors.cream}>🪙 {st.coins}</Txt><Txt variant="caption" color={colors.blush}>Love Coins</Txt></View>
          <View style={s.chip}><Txt variant="title" color={colors.cream}>🏅 {st.badges}/{cfg.achievements.length}</Txt><Txt variant="caption" color={colors.blush}>Badges</Txt></View>
        </View>
      </LinearGradient>

      <Txt variant="label">Badges</Txt>
      <View style={s.grid}>
        {cfg.achievements.map((a, i) => {
          const at = state.achievements[a.id];
          return (
            <Animated.View key={a.id} entering={FadeInDown.delay(i * 50)} style={{ width: '48.5%' }}>
              <View style={[s.badge, !at && s.locked]} testID={`badge-${a.id}`}>
                {at ? <LinearGradient colors={gradients.gold} style={s.medal}><Txt style={{ fontSize: 28 }}>{a.emoji}</Txt></LinearGradient>
                  : <View style={[s.medal, { backgroundColor: '#EEE3E7' }]}><Txt style={{ fontSize: 22 }}>🔒</Txt></View>}
                <Txt variant="title" center numberOfLines={2}>{a.title}</Txt>
                <Txt variant="caption" center>{at ? `Unlocked ${new Date(at).toLocaleDateString()}` : a.description}</Txt>
              </View>
            </Animated.View>
          );
        })}
      </View>

      <Txt variant="label">Progress</Txt>
      <GlassCard strong style={{ gap: 12 }}>
        {areas.map(a => (
          <View key={a.label} style={{ gap: 4 }}>
            <View style={s.row}><Txt variant="title">{a.e} {a.label}</Txt><Txt variant="caption">{a.v}/{a.max}</Txt></View>
            <ProgressBar value={a.max ? a.v / a.max : 0} height={8} />
          </View>
        ))}
      </GlassCard>

      <Button variant="soft" label="Cloud backup & recovery" icon="☁️" onPress={() => router.push('/cloud-account')} />

      <View style={{ marginTop: 20, gap: 6 }}>
        <Txt variant="caption" center>For {cfg.myName}: test everything first, then reset before you hand over the phone.</Txt>
        <Button variant="ghost" small label={confirm ? 'Tap again to erase ALL progress' : 'Reset all progress'} icon="⚠️" onPress={reset} testID="reset" />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  level: { borderRadius: radius.xl, padding: 20, gap: 8 },
  chips: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  chip: { alignItems: 'center', flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  badge: { backgroundColor: 'rgba(255,255,255,0.78)', borderRadius: radius.lg, padding: 14, alignItems: 'center', gap: 6, minHeight: 150, borderWidth: 1.5, borderColor: colors.gold },
  locked: { borderColor: colors.glassBorder, backgroundColor: 'rgba(255,255,255,0.45)' },
  medal: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
});
