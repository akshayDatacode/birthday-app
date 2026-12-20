import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../config/birthdayConfig';
import { useGame } from '../hooks/useGame';
import { useReward } from '../hooks/useReward';
import { colors, gradients } from '../utils/theme';
import { haptic } from '../utils/haptics';
import { Txt } from './Typography';

/** Slides in from the top whenever a badge unlocks (waits while a reward modal is open). */
export function AchievementToast() {
  const { toastQueue, shiftToast } = useGame();
  const { visible } = useReward();
  const insets = useSafeAreaInsets();
  const current = !visible ? toastQueue[0] : undefined;
  const a = cfg.achievements.find(x => x.id === current);
  useEffect(() => {
    if (!current) return;
    haptic.success();
    const t = setTimeout(shiftToast, 3200);
    return () => clearTimeout(t);
  }, [current]);
  if (!a) return null;
  return (
    <View pointerEvents="none" style={[s.wrap, { top: insets.top + 8 }]}>
      <Animated.View key={a.id} entering={SlideInUp.springify().damping(16)} exiting={SlideOutUp} style={s.toast}>
        <LinearGradient colors={gradients.gold} style={s.badge}><Txt style={{ fontSize: 26 }}>{a.emoji}</Txt></LinearGradient>
        <View style={{ flex: 1 }}>
          <Txt variant="label" color={colors.roseGold}>Achievement unlocked</Txt>
          <Txt variant="title">{a.title}</Txt>
          <Txt variant="caption">+{cfg.achievementReward.xp} XP · +{cfg.achievementReward.coins} 🪙</Txt>
        </View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 12, right: 12, zIndex: 100, elevation: 100 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.cream, borderRadius: 20, padding: 12, borderWidth: 1.5, borderColor: colors.gold, shadowColor: colors.burgundy, shadowOpacity: 0.25, shadowRadius: 14, elevation: 10 },
  badge: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
});
