import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, ZoomIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { RewardOptions } from '../hooks/useReward';
import { colors, gradients, radius } from '../utils/theme';
import { haptic } from '../utils/haptics';
import { Button } from './Button';
import { Confetti } from './Confetti';
import { SurpriseView } from './SurpriseView';
import { Txt } from './Typography';

function CountUp({ to, prefix = '+', suffix }: { to: number; prefix?: string; suffix: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!to) return;
    let v = 0;
    const step = Math.max(1, Math.ceil(to / 24));
    const t = setInterval(() => { v = Math.min(to, v + step); setN(v); if (v >= to) clearInterval(t); }, 35);
    return () => clearInterval(t);
  }, [to]);
  return <Txt variant="title" color={colors.burgundy}>{prefix}{n} {suffix}</Txt>;
}

export function RewardModal({ options, onClose }: { options: RewardOptions | null; onClose: () => void }) {
  const { height } = useWindowDimensions();
  const bob = useSharedValue(0);
  useEffect(() => {
    if (!options) return;
    haptic.success();
    bob.value = withRepeat(withSequence(withTiming(-8, { duration: 700 }), withTiming(0, { duration: 700 })), -1, true);
  }, [options]);
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  if (!options) return null;
  const o = options.outcome;
  const gained = !!o && (o.xp > 0 || o.coins > 0);
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.backdrop}>
        <Confetti />
        <Animated.View entering={ZoomIn.springify().damping(14)} style={[s.card, { maxHeight: height * 0.86 }]}>
          <LinearGradient colors={gradients.blush} style={s.head}>
            <Animated.Text style={[s.emoji, bobStyle]}>{options.emoji}</Animated.Text>
            <Txt variant="h1" center>{options.title}</Txt>
            {options.message ? <Txt center color={colors.textSoft} style={{ marginTop: 4 }}>{options.message}</Txt> : null}
          </LinearGradient>
          <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
            {gained && (
              <Animated.View entering={FadeIn.delay(250)} style={s.gains}>
                {o!.xp > 0 && <View style={s.pill}><Txt>⭐</Txt><CountUp to={o!.xp} suffix="XP" /></View>}
                {o!.coins > 0 && <View style={s.pill}><Txt>🪙</Txt><CountUp to={o!.coins} suffix="Love Coins" /></View>}
              </Animated.View>
            )}
            {options.replay && <Txt variant="small" center>Rewards already collected for this one — but the surprise is yours to relive 💞</Txt>}
            {options.surprise && (
              <Animated.View entering={FadeIn.delay(450)} style={{ width: '100%' }}>
                <Txt variant="label" center style={{ marginBottom: 8 }}>🎁 Surprise unlocked</Txt>
                <SurpriseView surprise={options.surprise} />
              </Animated.View>
            )}
            <Button label={options.primaryLabel ?? 'Yay! ❤️'} onPress={onClose} style={{ alignSelf: 'stretch', marginTop: 6 }} testID="reward-close" />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(74,13,34,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 440, backgroundColor: colors.cream, borderRadius: radius.xl, overflow: 'hidden', borderWidth: 2, borderColor: colors.roseGoldLight },
  head: { alignItems: 'center', paddingTop: 22, paddingBottom: 16, paddingHorizontal: 20 },
  emoji: { fontSize: 64, marginBottom: 4 },
  body: { padding: 20, gap: 14, alignItems: 'center' },
  gains: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: colors.roseGoldLight },
});
