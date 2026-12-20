import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { colors, radius, shadow } from '../utils/theme';

type Props = ViewProps & { strong?: boolean; padded?: boolean; tint?: string };

/** Frosted-glass card (translucent instead of a live blur: much cheaper on Android). */
export function GlassCard({ strong, padded = true, tint, style, children, ...rest }: Props) {
  return (
    <View {...rest} style={[s.card, strong && s.strong, padded && s.pad, tint ? { backgroundColor: tint } : null, style]}>
      <View pointerEvents="none" style={s.shine} />
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.glass, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.glassBorder, overflow: 'hidden', ...shadow },
  strong: { backgroundColor: colors.glassStrong },
  pad: { padding: 28 },
  shine: { position: 'absolute', top: 0, left: 0, right: 0, height: '45%', backgroundColor: 'rgba(255,255,255,0.18)' },
});
