import React, { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeIn, interpolate, Extrapolation, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { Exhibit } from '../../config/types';
import { Button, GlassCard, Photo, Screen, Txt } from '../../components';
import { useGame } from '../../hooks/useGame';
import { colors } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

function Frame({ ex, i, x, step, w }: { ex: Exhibit; i: number; x: SharedValue<number>; step: number; w: number }) {
  const st = useAnimatedStyle(() => {
    const inp = [(i - 1) * step, i * step, (i + 1) * step];
    return {
      transform: [
        { scale: interpolate(x.value, inp, [0.86, 1, 0.86], Extrapolation.CLAMP) },
        { rotate: `${interpolate(x.value, inp, [i % 2 ? 5 : -5, i % 2 ? 1.5 : -1.5, i % 2 ? -5 : 5], Extrapolation.CLAMP)}deg` },
      ],
      opacity: interpolate(x.value, inp, [0.6, 1, 0.6], Extrapolation.CLAMP),
    };
  });
  return (
    <Animated.View style={[s.polaroid, { width: w }, st]}>
      <View style={s.tape} />
      <Photo src={ex.photo} emoji={ex.emoji} width={w - 24} height={w - 24} radius={4} />
      <Txt variant="italic" center style={{ marginTop: 10 }}>{ex.title}</Txt>
      <Txt variant="caption" center>{ex.date}</Txt>
    </Animated.View>
  );
}

/** One museum room: swipeable polaroid exhibits with notes. */
export default function RoomScreen() {
  const { room } = useLocalSearchParams<{ room: string }>();
  const router = useRouter();
  const r = cfg.museum.find(m => m.id === room);
  const { visitRoom } = useGame();
  const { width } = useWindowDimensions();
  const [i, setI] = useState(0);
  const x = useSharedValue(0);
  const W = Math.min(width * 0.72, 320), GAP = 14, STEP = W + GAP;
  const onScroll = useAnimatedScrollHandler(e => { x.value = e.contentOffset.x; });
  useEffect(() => { if (r) visitRoom(r.id); }, [r?.id]);
  if (!r) return <Screen title="Room not found"><GlassCard><Txt center>This room doesn't exist 🙈</Txt></GlassCard></Screen>;
  const idx = cfg.museum.findIndex(m => m.id === r.id);
  const next = cfg.museum[idx + 1];
  const ex = r.exhibits[Math.min(i, r.exhibits.length - 1)];
  return (
    <Screen title={r.title} subtitle={`Room ${idx + 1} of ${cfg.museum.length} · ${r.tagline}`} colors={[r.colors[0], r.colors[1], colors.cream]}>
      <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={STEP} decelerationRate="fast" onScroll={onScroll} scrollEventThrottle={16}
        style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: (width - W) / 2, gap: GAP, paddingVertical: 18 }}
        onMomentumScrollEnd={e => { const k = Math.round(e.nativeEvent.contentOffset.x / STEP); if (k !== i) { setI(k); haptic.tap(); } }}
        onScrollEndDrag={e => { const k = Math.round(e.nativeEvent.contentOffset.x / STEP); if (k !== i) setI(Math.max(0, Math.min(r.exhibits.length - 1, k))); }}
        testID="exhibits">
        {r.exhibits.map((e, k) => <Frame key={k} ex={e} i={k} x={x} step={STEP} w={W} />)}
      </Animated.ScrollView>
      <View style={s.dots}>{r.exhibits.map((_, k) => <View key={k} style={[s.dot, k === i && s.dotOn]} />)}</View>
      <Animated.View key={i} entering={FadeIn.duration(400)}>
        <GlassCard strong style={{ gap: 6 }}>
          <Txt variant="label">Exhibit {i + 1} · {ex.date}</Txt>
          <Txt variant="title">{ex.description}</Txt>
          <Txt variant="italic">“{ex.note}”</Txt>
        </GlassCard>
      </Animated.View>
      {i < r.exhibits.length - 1 ? <Txt variant="caption" center>swipe for more →</Txt> : null}
      {next
        ? <Button variant="soft" label={`Next room: ${next.title}`} icon={next.emoji} onPress={() => router.replace(`/museum/${next.id}`)} testID="next-room" />
        : <Button variant="soft" label="Back to the museum lobby" icon="🏛️" onPress={() => router.back()} />}
    </Screen>
  );
}

const s = StyleSheet.create({
  polaroid: { backgroundColor: '#fff', padding: 12, paddingBottom: 14, borderRadius: 6, alignItems: 'center', shadowColor: colors.burgundy, shadowOpacity: 0.22, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 7 },
  tape: { position: 'absolute', top: -10, width: 70, height: 22, backgroundColor: 'rgba(247,198,212,0.8)', transform: [{ rotate: '-4deg' }], zIndex: 2 },
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(109,18,48,0.25)' },
  dotOn: { width: 20, backgroundColor: colors.burgundy },
});
