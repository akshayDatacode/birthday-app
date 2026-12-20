import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, GlassCard, ProgressBar, Screen, SurpriseView, Txt } from '../../components';
import { useGame } from '../../hooks/useGame';
import { useReward } from '../../hooks/useReward';
import { canStartMission, completedMissionCount, isMissionComplete } from '../../services/gameEngine';
import { colors, gradients, radius } from '../../utils/theme';
import { MissionActivity } from './activities';
import { goBack } from '../../navigation/goBack';

export default function MissionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, completeMission } = useGame();
  const reward = useReward();
  const mission = cfg.missions.find(m => String(m.id) === id);
  const [playing, setPlaying] = useState(false);
  const [round, setRound] = useState(0);
  const [showSurprise, setShowSurprise] = useState(false);

  if (!mission) {
    return <Screen title="Mission not found"><GlassCard><Txt center>This mission doesn't exist 🙈</Txt></GlassCard></Screen>;
  }
  const cat = cfg.missionCategories[mission.category];
  const complete = isMissionComplete(state, mission.id);
  const locked = !canStartMission(state, mission.id);
  const isFinale = mission.activity.kind === 'finale';
  // the falling-hearts game needs a fixed (non-scrolling) play area
  const fixed = playing && mission.activity.kind === 'game' && mission.activity.game === 'catch-hearts';

  const finish = () => {
    const o = completeMission(mission.id);
    reward.show({
      emoji: mission.emoji,
      title: o.firstTime ? `Mission ${mission.id} complete!` : 'Mission replayed 💞',
      message: mission.title,
      outcome: o,
      replay: !o.firstTime,
      surprise: mission.surprise,
      primaryLabel: isFinale ? 'Open my final birthday letter 💝' : 'Back to missions',
      onClose: () => (isFinale ? router.replace('/journey?step=5') : goBack(router, '/missions')),
    });
  };

  return (
    <Screen
      title={`Mission ${mission.id}`}
      subtitle={`${cat.emoji} ${cat.title}`}
      showStats
      scroll={!fixed}
      onBack={playing ? () => setPlaying(false) : undefined}
    >
      {!playing ? (
        <View style={{ gap: 14 }}>
          <Animated.View entering={FadeInDown.springify().damping(16)}>
            <LinearGradient colors={isFinale ? gradients.gold : [cat.color + '33', '#FFFFFF']} style={s.hero}>
              <View style={[s.badge, { borderColor: cat.color }]}><Txt style={{ fontSize: 20 }}  variant="h1" color={cat.color}>{mission.id}</Txt></View>
              <Animated.Text entering={ZoomIn.delay(150).springify()} style={{ fontSize: 64 }}>{mission.emoji}</Animated.Text>
              <Txt variant="h1" center>{mission.title}</Txt>
              <Txt center color={colors.textSoft}>{mission.description}</Txt>
              <View style={s.rewards}>
                <View style={s.pill}><Txt variant="caption" color={colors.burgundy}>⭐ +{mission.xp} XP</Txt></View>
                <View style={s.pill}><Txt variant="caption" color={colors.burgundy}>🪙 +{mission.coins} coins</Txt></View>
                <View style={s.pill}><Txt variant="caption" color={colors.burgundy}>🎁 surprise</Txt></View>
              </View>
            </LinearGradient>
          </Animated.View>

          {locked ? (
            <GlassCard strong style={{ gap: 10, alignItems: 'center' }}>
              <Txt style={{ fontSize: 40 }}>🔒</Txt>
              <Txt variant="title" center>Finish missions 1–22 to unlock the final mission</Txt>
              <ProgressBar value={completedMissionCount(state) / 22} />
              <Txt variant="small">{completedMissionCount(state)}/22 done</Txt>
              <Button label="See all missions" variant="soft" onPress={() => router.replace('/missions')} style={{ alignSelf: 'stretch' }} />
            </GlassCard>
          ) : (
            <>
              {complete && (
                <GlassCard style={{ gap: 6 }}>
                  <Txt variant="title" color={colors.success}>✓ Completed</Txt>
                  <Txt variant="small">Replays are just for fun — rewards are only given once.</Txt>
                </GlassCard>
              )}
              <Button label={complete ? 'Play again' : 'Start mission'} icon={complete ? '🔁' : '▶'} onPress={() => { setRound(r => r + 1); setPlaying(true); }} testID="start-mission" />
              {complete && <Button variant="ghost" label={showSurprise ? 'Hide surprise' : 'See my surprise again'} icon="🎁" onPress={() => setShowSurprise(v => !v)} testID="see-surprise" />}
              {complete && showSurprise && <Animated.View entering={FadeIn}><SurpriseView surprise={mission.surprise} /></Animated.View>}
            </>
          )}
        </View>
      ) : (
        <Animated.View key={round} entering={FadeIn} style={fixed ? { flex: 1 } : { gap: 14 }}>
          <MissionActivity mission={mission} onComplete={finish} />
        </Animated.View>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8, borderRadius: radius.xl, padding: 22, borderWidth: 1.5, borderColor: colors.glassBorder },
  badge: { position: 'absolute', top: 14, left: 14, width: 46, height: 46, borderRadius: 23, borderWidth: 2, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  rewards: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 },
  pill: { backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: colors.roseGoldLight },
});
