import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Img } from '../config/types';

/** Shows a local photo, or a soft gradient with an emoji when no photo has been added yet. */
export function Photo({ src, emoji = '📸', width, height, radius = 14, style }: { src: Img | undefined; emoji?: string; width: number | `${number}%`; height: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  if (src) return <Image source={src} style={[{ width, height, borderRadius: radius }, style as any]} resizeMode="cover" />;
  return (
    <LinearGradient colors={['#F7C6D4', '#E4D6F7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ width, height, borderRadius: radius }, s.ph, style]}>
      <Text style={{ fontSize: Math.min(height * 0.32, 64) }}>{emoji}</Text>
      <View style={s.badge}><Text style={s.badgeT}>photo coming soon</Text></View>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  ph: { alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', bottom: 8, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.55)' },
  badgeT: { fontSize: 9, color: '#6D1230', letterSpacing: 0.5 },
});
