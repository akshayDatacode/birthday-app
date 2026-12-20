import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { GlassCard, PressableScale, Screen, Txt } from '../../components';
import { GAMES } from '../../games';
import { useGame } from '../../hooks/useGame';
import { colors, radius } from '../../utils/theme';

export default function ArcadeScreen() {
  const router = useRouter();
  const { state } = useGame();
  const won = GAMES.filter(g => state.rewardedGames.includes(g.id)).length;
  return (
    <Screen title="Love Arcade" subtitle="8 games, infinite replays" showStats>
      <GlassCard strong style={s.banner}>
        <Txt style={{ fontSize: 38 }}>🕹️</Txt>
        <View style={{ flex: 1 }}>
          <Txt variant="title">{won}/{GAMES.length} games won</Txt>
          <Txt variant="small">First win of each game: +{cfg.arcadeReward.xp} XP & +{cfg.arcadeReward.coins} Love Coins</Txt>
        </View>
      </GlassCard>
      <View style={s.grid}>
        {GAMES.map((g, i) => {
          const st = state.games[g.id];
          const rewarded = state.rewardedGames.includes(g.id);
          return (
            <Animated.View key={g.id} entering={FadeInDown.delay(i * 60)} style={{ width: '48.5%' }}>
              <PressableScale onPress={() => router.push(`/arcade/${g.id}`)} testID={`game-${g.id}`}>
                <LinearGradient colors={g.colors} style={s.card}>
                  <View style={s.icon}><Txt style={{ fontSize: 30 }}>{g.emoji}</Txt></View>
                  <Txt variant="title" numberOfLines={1}>{g.title}</Txt>
                  <Txt variant="caption" numberOfLines={2}>{g.tagline}</Txt>
                  <View style={s.foot}>
                    <Txt variant="caption" color={colors.burgundy}>{st ? `Played ${st.plays}×` : 'New!'}</Txt>
                    <Txt variant="caption">{rewarded ? '🏅' : `+${cfg.arcadeReward.coins}🪙`}</Txt>
                  </View>
                </LinearGradient>
              </PressableScale>
            </Animated.View>
          );
        })}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  card: { borderRadius: radius.lg, padding: 14, gap: 6, minHeight: 170, borderWidth: 1.5, borderColor: colors.glassBorder },
  icon: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.75)', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  foot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 'auto' },
});
