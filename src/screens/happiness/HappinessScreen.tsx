import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, ZoomIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { HappinessType } from '../../config/types';
import { Button, Confetti, Txt } from '../../components';
import { useGame } from '../../hooks/useGame';
import { goBack } from '../../navigation/goBack';
import { colors, gradients, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

const TYPE: Record<HappinessType, { label: string; emoji: string }> = {
  compliment: { label: 'A compliment', emoji: '🌸' }, joke: { label: 'A silly joke', emoji: '😂' }, love: { label: 'A love note', emoji: '💌' },
  memory: { label: 'A memory', emoji: '📸' }, challenge: { label: 'Mini challenge', emoji: '🎯' }, question: { label: 'Surprise question', emoji: '❓' }, hug: { label: 'Virtual hug', emoji: '🤗' },
};

/** "MAKE ME SMILE ❤️": a gift box that bursts into a random happiness (no repeats until all are seen). */
export default function HappinessScreen() {
  const router = useRouter();
  const { state, draw, smile } = useGame();
  const [item, setItem] = useState<number | null>(null);
  const [opening, setOpening] = useState(false);
  const [burst, setBurst] = useState(0);
  const wobble = useSharedValue(0);
  useEffect(() => { wobble.value = withRepeat(withSequence(withTiming(-5, { duration: 110 }), withTiming(5, { duration: 110 }), withTiming(0, { duration: 110 }), withTiming(0, { duration: 900 })), -1); }, []);
  const boxSt = useAnimatedStyle(() => ({ transform: [{ rotate: `${wobble.value}deg` }] }));

  const open = () => {
    if (opening) return;
    setOpening(true); haptic.medium();
    wobble.value = withSequence(...[-14, 14, -12, 12, -8, 8, 0].map(v => withTiming(v, { duration: 70 })));
    setTimeout(() => {
      setItem(draw('happiness', cfg.happiness.length));
      smile();
      setBurst(b => b + 1); setOpening(false); haptic.success();
    }, 600);
  };
  const h = item !== null ? cfg.happiness[item] : null;
  const seen = state.bags.happiness?.cycle.length ?? 0;
  return (
    <View style={s.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => goBack(router)} accessibilityLabel="Close" />
      {burst > 0 && <Confetti key={burst} originY={0.4} />}
      <Animated.View entering={ZoomIn.springify().damping(15)} style={s.card}>
        <LinearGradient colors={gradients.blush} style={s.head}>
          <Txt variant="label">Make me smile</Txt>
          <Txt variant="h1" center>{h ? `${TYPE[h.type].emoji} ${TYPE[h.type].label}` : 'A little happiness, just for you'}</Txt>
        </LinearGradient>
        <View style={s.body}>
          {h ? (
            <Animated.View key={`${item}-${burst}`} entering={ZoomIn.springify().damping(13)} style={s.reveal}>
              <Txt variant="italic" center style={{ fontSize: 19, lineHeight: 28 }} testID="happiness-text">{h.text}</Txt>
            </Animated.View>
          ) : (
            <Pressable onPress={open} testID="gift-box" accessibilityLabel="Open the gift">
              <Animated.Text style={[{ fontSize: 96, textAlign: 'center' }, boxSt]}>🎁</Animated.Text>
              <Txt variant="small" center>Tap the gift</Txt>
            </Pressable>
          )}
          <Button label={h ? 'Another one ❤️' : 'MAKE ME SMILE ❤️'} onPress={open} disabled={opening} testID="smile-again" style={{ alignSelf: 'stretch' }} />
          <Animated.View entering={FadeIn.delay(300)}><Txt variant="caption" center>Smiles so far: {state.smiles} · {seen}/{cfg.happiness.length} surprises in this round</Txt></Animated.View>
          <Button variant="ghost" small label="Close" onPress={() => goBack(router)} testID="close-happiness" />
        </View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(74,13,34,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 440, backgroundColor: colors.cream, borderRadius: radius.xl, overflow: 'hidden', borderWidth: 2, borderColor: colors.roseGoldLight },
  head: { padding: 20, alignItems: 'center', gap: 4 },
  body: { padding: 20, gap: 14 },
  reveal: { backgroundColor: '#fff', borderRadius: radius.lg, padding: 20, borderWidth: 1.5, borderColor: colors.roseGoldLight, minHeight: 140, justifyContent: 'center' },
});
