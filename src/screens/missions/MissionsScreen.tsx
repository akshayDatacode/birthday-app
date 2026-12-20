import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { MissionCategory } from '../../config/types';
import { GlassCard, PressableScale, ProgressBar, Screen, Txt } from '../../components';
import { useGame, useStats } from '../../hooks/useGame';
import { canStartMission, isMissionComplete } from '../../services/gameEngine';
import { colors, radius } from '../../utils/theme';

const CATS: MissionCategory[] = ['fun', 'love', 'memory', 'future'];

export default function MissionsScreen() {
  const router = useRouter();
  const { state } = useGame();
  const { missionsDone } = useStats();
  const nextId = cfg.missions.find(m => !isMissionComplete(state, m.id) && canStartMission(state, m.id))?.id;
  return (
    <Screen title="Mission 23" subtitle="23 surprises, one love story" showStats>
      <GlassCard strong style={{ gap: 10 }}>
        <View style={s.row}>
          <Txt variant="h2">{missionsDone}/23 complete</Txt>
          <Txt style={{ fontSize: 28 }}>{missionsDone >= 23 ? '🏆' : '🎯'}</Txt>
        </View>
        <ProgressBar value={missionsDone / 23} height={12} />
        <Txt variant="small">Play in any order. Mission 23 opens when the other 22 are complete.</Txt>
      </GlassCard>
      {CATS.map((cat, ci) => {
        const meta = cfg.missionCategories[cat];
        const ms = cfg.missions.filter(m => m.category === cat);
        const done = ms.filter(m => isMissionComplete(state, m.id)).length;
        return (
          <Animated.View key={cat} entering={FadeInDown.delay(ci * 80)} style={{ gap: 8 }}>
            <View style={s.catHead}>
              <Txt variant="label" color={meta.color}>{meta.emoji} {meta.title}</Txt>
              <Txt variant="caption">{done}/{ms.length}</Txt>
            </View>
            {ms.map(m => {
              const complete = isMissionComplete(state, m.id);
              const locked = !canStartMission(state, m.id);
              const isNext = m.id === nextId;
              return (
                <PressableScale key={m.id} onPress={() => router.push(`/missions/${m.id}`)} testID={`mission-${m.id}`} scaleTo={0.98}>
                  <View style={[s.card, { borderLeftColor: meta.color }, complete && s.cardDone, isNext && s.cardNext]}>
                    <View style={[s.num, { backgroundColor: complete ? meta.color : '#fff', borderColor: meta.color }]}>
                      <Txt variant="title" color={complete ? '#fff' : meta.color}>{complete ? '✓' : m.id}</Txt>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt variant="title" numberOfLines={1}>{m.emoji} {m.title}</Txt>
                      <Txt variant="small" numberOfLines={1}>{locked ? 'Complete missions 1–22 to unlock' : m.description}</Txt>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      {locked ? <Txt style={{ fontSize: 18 }}>🔒</Txt> : <Txt variant="caption" color={colors.burgundy}>+{m.xp} XP</Txt>}
                      {isNext ? <Txt variant="caption" color={colors.hotPink}>next ▶</Txt> : null}
                    </View>
                  </View>
                </PressableScale>
              );
            })}
          </Animated.View>
        );
      })}
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catHead: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, marginTop: 6 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: radius.md, padding: 12, borderLeftWidth: 4, borderWidth: 1, borderColor: colors.glassBorder },
  cardDone: { backgroundColor: 'rgba(255,255,255,0.45)' },
  cardNext: { borderColor: colors.hotPink, borderWidth: 1.5 },
  num: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
});
