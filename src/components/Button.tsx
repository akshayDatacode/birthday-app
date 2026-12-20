import React from 'react';
import { Pressable, PressableProps, StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, gradients, radius } from '../utils/theme';
import { haptic } from '../utils/haptics';

type ScaleProps = PressableProps & { style?: StyleProp<ViewStyle>; scaleTo?: number; children?: React.ReactNode; silent?: boolean };

const APressable = Animated.createAnimatedComponent(Pressable);

/** Pressable with a springy press-in scale + haptic tick. */
export function PressableScale({ style, scaleTo = 0.96, children, onPress, disabled, silent, ...rest }: ScaleProps) {
  const sc = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return (
    <APressable
      {...rest}
      disabled={disabled}
      onPressIn={() => (sc.value = withSpring(scaleTo, { damping: 15, stiffness: 300 }))}
      onPressOut={() => (sc.value = withSpring(1, { damping: 12, stiffness: 220 }))}
      onPress={e => { if (!silent) haptic.tap(); onPress?.(e); }}
      style={[style, a, disabled && { opacity: 0.45 }]}
    >
      {children}
    </APressable>
  );
}

type Variant = 'primary' | 'gold' | 'soft' | 'ghost';
type BtnProps = { label: string; onPress?: () => void; variant?: Variant; disabled?: boolean; icon?: string; style?: StyleProp<ViewStyle>; small?: boolean; testID?: string };

export function Button({ label, onPress, variant = 'primary', disabled, icon, style, small, testID }: BtnProps) {
  const grad = variant === 'gold' ? gradients.gold : variant === 'soft' ? gradients.blush : gradients.button;
  const textColor = variant === 'primary' ? colors.cream : colors.burgundy;
  const inner = (
    <View style={s.row}>
      {icon ? <Text style={[s.icon, small && { fontSize: 15 }]}>{icon}</Text> : null}
      <Text style={[s.label, { color: textColor }, small && s.smallLabel]} numberOfLines={2}>{label}</Text>
    </View>
  );
  return (
    <PressableScale testID={testID} accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={[s.wrap, style]}>
      {variant === 'ghost'
        ? <View style={[s.btn, s.ghost, small && s.small]}>{inner}</View>
        : <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.btn, small && s.small]}>{inner}</LinearGradient>}
    </PressableScale>
  );
}

const s = StyleSheet.create({
  wrap: { borderRadius: radius.pill, shadowColor: colors.burgundy, shadowOpacity: 0.22, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 4 },
  btn: { borderRadius: radius.pill, paddingVertical: 15, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' },
  small: { paddingVertical: 10, paddingHorizontal: 16 },
  ghost: { backgroundColor: 'rgba(255,255,255,0.55)', borderWidth: 1.5, borderColor: colors.roseGoldLight },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  icon: { fontSize: 18 },
  label: { fontFamily: fonts.bold, fontSize: 15, letterSpacing: 0.4, textAlign: 'center', flexShrink: 1 },
  smallLabel: { fontSize: 13 },
});
