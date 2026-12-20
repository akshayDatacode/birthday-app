import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients } from '../utils/theme';

export function ProgressBar({ value, height = 10, colors = gradients.roseGold, style }: { value: number; height?: number; colors?: readonly [string, string, ...string[]]; style?: StyleProp<ViewStyle> }) {
  const v = useSharedValue(0);
  useEffect(() => { v.value = withTiming(Math.max(0, Math.min(1, value)), { duration: 900, easing: Easing.out(Easing.cubic) }); }, [value]);
  const a = useAnimatedStyle(() => ({ width: `${v.value * 100}%` }));
  return (
    <View style={[s.track, { height, borderRadius: height / 2 }, style]} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <Animated.View style={[{ height, borderRadius: height / 2, overflow: 'hidden' }, a]}>
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}
const s = StyleSheet.create({ track: { width: '100%', backgroundColor: 'rgba(255,255,255,0.6)', overflow: 'hidden' } });
