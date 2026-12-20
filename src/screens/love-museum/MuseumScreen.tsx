import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { GlassCard, PressableScale, ProgressBar, Screen, Txt } from '../../components';
import { useGame } from '../../hooks/useGame';
import { colors, radius } from '../../utils/theme';

/** Museum lobby: a timeline of 5 rooms. */
export default function MuseumScreen() {
  const router = useRouter();
  const { state } = useGame();
  const visited = cfg.museum.filter(r => state.museumVisited.includes(r.id)).length;
  return (
    <Screen title="Our Love Museum" subtitle="Five rooms, one story">
      <GlassCard strong style={{ gap: 8, alignItems: 'center' }}>
        <Txt style={{ fontSize: 44 }}>🏛️</Txt>
        <Txt variant="italic" center>Welcome, {cfg.herName}. Entry is free — exit is not allowed 😌</Txt>
        <ProgressBar value={visited / cfg.museum.length} />
        <Txt variant="caption">{visited}/{cfg.museum.length} rooms visited</Txt>
      </GlassCard>
      <View>
        {cfg.museum.map((r, i) => {
          const seen = state.museumVisited.includes(r.id);
          return (
            <Animated.View key={r.id} entering={FadeInDown.delay(i * 90)} style={s.row}>
              <View style={s.rail}>
                <View style={[s.line, i === 0 && { top: 30 }, i === cfg.museum.length - 1 && { height: 30 }]} />
                <View style={[s.dot, seen && { backgroundColor: colors.roseGold }]}><Txt variant="caption" color={seen ? '#fff' : colors.burgundy}>{i + 1}</Txt></View>
              </View>
              <PressableScale onPress={() => router.push(`/museum/${r.id}`)} style={{ flex: 1, marginBottom: 12 }} testID={`room-${r.id}`}>
                <LinearGradient colors={r.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.card}>
                  <Txt style={{ fontSize: 34 }}>{r.emoji}</Txt>
                  <View style={{ flex: 1 }}>
                    <Txt variant="label">Room {i + 1}</Txt>
                    <Txt variant="h2">{r.title}</Txt>
                    <Txt variant="small">{r.tagline} · {r.exhibits.length} exhibits</Txt>
                  </View>
                  <Txt>{seen ? '✅' : '›'}</Txt>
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
  row: { flexDirection: 'row', gap: 10 },
  rail: { width: 30, alignItems: 'center' },
  line: { position: 'absolute', top: 0, bottom: 0, width: 3, backgroundColor: colors.roseGoldLight },
  dot: { marginTop: 22, width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff', borderWidth: 2, borderColor: colors.roseGold, alignItems: 'center', justifyContent: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.lg, padding: 16, borderWidth: 1.5, borderColor: colors.glassBorder },
});
